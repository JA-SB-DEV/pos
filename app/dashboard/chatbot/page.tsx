"use client"

import type React from "react"

import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from "ai"
import { useState, useEffect, useRef } from "react"
import type { ChatbotMessage } from "@/app/api/chatbot/route"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Send,
  Bot,
  User,
  Loader2,
  Sparkles,
  Minimize2,
  Maximize2,
  Star,
  ThumbsUp,
  ThumbsDown,
  Search,
  History,
  Download,
  Settings,
  MessageSquare,
  Trash2,
  Copy,
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function ChatbotPage() {
  const [inputValue, setInputValue] = useState("")
  const [isCompactMode, setIsCompactMode] = useState(false)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const [conversations, setConversations] = useState<any[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const [showHistory, setShowHistory] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [suggestions, setSuggestions] = useState<any[]>([])
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [showSettings, setShowSettings] = useState(false)
  const [userSettings, setUserSettings] = useState({
    compact_mode: false,
    auto_suggestions: true,
    theme: "light",
  })

  const { messages, sendMessage, status, setMessages } = useChat<ChatbotMessage>({
    transport: new DefaultChatTransport({ api: "/api/chatbot" }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
  })

  useEffect(() => {
    loadConversations()
    loadSuggestions()
    loadUserSettings()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages])

  const loadConversations = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from("chatbot_conversations")
      .select("*")
      .order("last_message_at", { ascending: false })
      .limit(20)

    if (data) setConversations(data)
  }

  const loadSuggestions = async () => {
    const supabase = createClient()
    const { data } = await supabase.from("chatbot_suggestions").select("*").eq("is_active", true).order("order_index")

    if (data) setSuggestions(data)
  }

  const loadUserSettings = async () => {
    const supabase = createClient()
    const { data } = await supabase.from("chatbot_user_settings").select("*").single()

    if (data) {
      setUserSettings(data)
      setIsCompactMode(data.compact_mode)
    }
  }

  const createNewConversation = async () => {
    const supabase = createClient()
    const { data: user } = await supabase.auth.getUser()

    if (!user.user) return

    const { data, error } = await supabase
      .from("chatbot_conversations")
      .insert({
        user_id: user.user.id,
        title: "Nueva conversación",
        is_archived: false,
      })
      .select()
      .single()

    if (data) {
      setCurrentConversationId(data.id)
      setMessages([])
      await loadConversations()
    }
  }

  const loadConversation = async (conversationId: string) => {
    const supabase = createClient()
    const { data } = await supabase
      .from("chatbot_messages")
      .select("*")
      .eq("conversation_id", conversationId)
      .order("created_at")

    if (data) {
      // Convertir mensajes de la BD al formato del chat
      const chatMessages = data.map((msg) => ({
        id: msg.id,
        role: msg.role,
        parts: [{ type: "text", text: msg.content }],
      })) as any[]

      setMessages(chatMessages)
      setCurrentConversationId(conversationId)
      setShowHistory(false)
    }
  }

  const deleteConversation = async (conversationId: string) => {
    const supabase = createClient()
    await supabase.from("chatbot_conversations").delete().eq("id", conversationId)

    await loadConversations()
    if (currentConversationId === conversationId) {
      setCurrentConversationId(null)
      setMessages([])
    }
  }

  const toggleFavorite = async (messageId: string) => {
    const supabase = createClient()
    const { data: user } = await supabase.auth.getUser()

    if (!user.user) return

    if (favorites.has(messageId)) {
      await supabase.from("chatbot_favorites").delete().eq("message_id", messageId).eq("user_id", user.user.id)

      setFavorites((prev) => {
        const newSet = new Set(prev)
        newSet.delete(messageId)
        return newSet
      })
    } else {
      await supabase.from("chatbot_favorites").insert({
        user_id: user.user.id,
        message_id: messageId,
      })

      setFavorites((prev) => new Set([...prev, messageId]))
    }
  }

  const submitFeedback = async (messageId: string, rating: number) => {
    const supabase = createClient()
    const { data: user } = await supabase.auth.getUser()

    if (!user.user) return

    await supabase.from("chatbot_feedback").upsert({
      user_id: user.user.id,
      message_id: messageId,
      rating,
    })

    toast({
      title: "Gracias por tu feedback",
      description: "Tu opinión nos ayuda a mejorar el asistente",
    })
  }

  const exportConversation = async (format: "pdf" | "txt" | "json") => {
    toast({
      title: "Exportando conversación",
      description: `Se está generando el archivo ${format.toUpperCase()}...`,
    })

    // Aquí se implementaría la lógica de exportación
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim() && status !== "in_progress") {
      sendMessage({ text: inputValue })
      setInputValue("")
    }
  }

  const quickActions = suggestions.slice(0, 12)

  const filteredConversations = conversations.filter((conv) =>
    conv.title?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20">
      {showHistory && (
        <div className="w-80 border-r bg-white/90 backdrop-blur-sm flex flex-col">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-semibold text-gray-900">Conversaciones</h2>
              <Button size="sm" variant="ghost" onClick={() => setShowHistory(false)}>
                <Minimize2 className="h-4 w-4" />
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-sm"
              />
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-2 space-y-1">
              {filteredConversations.map((conv) => (
                <div
                  key={conv.id}
                  className={`group flex items-center justify-between p-2 rounded-lg hover:bg-gray-100 cursor-pointer ${
                    currentConversationId === conv.id ? "bg-blue-50" : ""
                  }`}
                  onClick={() => loadConversation(conv.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{conv.title}</p>
                    <p className="text-xs text-gray-500">{new Date(conv.last_message_at).toLocaleDateString()}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteConversation(conv.id)
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-3 border-t">
            <Button onClick={createNewConversation} className="w-full" size="sm">
              <MessageSquare className="h-4 w-4 mr-2" />
              Nueva conversación
            </Button>
          </div>
        </div>
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        <div className="border-b bg-white/80 backdrop-blur-sm px-6 py-3 shadow-sm">
          <div className="mx-auto max-w-5xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" onClick={() => setShowHistory(!showHistory)}>
                <History className="h-4 w-4" />
              </Button>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 shadow-md">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">Asistente Inteligente</h1>
                <p className="text-xs text-gray-600">Gestiona tu negocio con IA</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Exportar conversación</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => exportConversation("pdf")}>Como PDF</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportConversation("txt")}>Como TXT</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportConversation("json")}>Como JSON</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCompactMode(!isCompactMode)}
                className="text-gray-600"
              >
                {isCompactMode ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <ScrollArea ref={scrollAreaRef} className="h-full">
            <div className="mx-auto max-w-5xl px-6 py-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/10 to-purple-600/10">
                    <Bot className="h-8 w-8 text-blue-600" />
                  </div>
                  <h2 className="mb-1 text-lg font-semibold text-gray-900">¡Hola! Soy tu asistente de Kyros ERP</h2>
                  <p className="mb-4 max-w-md text-sm text-gray-600">
                    Puedo ayudarte con productos, clientes, ventas, RR.HH., finanzas, CRM y mucho más.
                  </p>

                  {userSettings.auto_suggestions && quickActions.length > 0 && (
                    <div className="w-full max-w-3xl">
                      <p className="text-xs text-gray-500 mb-2">Sugerencias rápidas:</p>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {quickActions.map((action) => (
                          <Button
                            key={action.id}
                            variant="outline"
                            size="sm"
                            className="justify-start text-left text-xs h-auto py-2 bg-transparent"
                            onClick={() => {
                              setInputValue(action.question)
                              // Incrementar contador de uso
                              const supabase = createClient()
                              supabase
                                .from("chatbot_suggestions")
                                .update({ usage_count: action.usage_count + 1 })
                                .eq("id", action.id)
                                .then()
                            }}
                          >
                            <Sparkles className="mr-1.5 h-3 w-3 shrink-0" />
                            <span className="line-clamp-2">{action.display_text}</span>
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-3">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {message.role === "assistant" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-sm">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                    )}

                    <div
                      className={`flex max-w-[75%] flex-col gap-1.5 ${
                        message.role === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      {message.parts.map((part, index) => {
                        if (part.type === "text") {
                          return (
                            <div key={index} className="group relative">
                              <Card
                                className={`${isCompactMode ? "p-2.5" : "p-3"} ${
                                  message.role === "user"
                                    ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-md"
                                    : "bg-white shadow-sm border-gray-200"
                                }`}
                              >
                                <p
                                  className={`whitespace-pre-wrap leading-relaxed ${isCompactMode ? "text-xs" : "text-sm"}`}
                                >
                                  {part.text}
                                </p>
                              </Card>

                              {message.role === "assistant" && !isCompactMode && (
                                <div className="absolute -bottom-6 right-0 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 w-6 p-0"
                                    onClick={() => toggleFavorite(message.id)}
                                  >
                                    <Star
                                      className={`h-3 w-3 ${favorites.has(message.id) ? "fill-yellow-400 text-yellow-400" : ""}`}
                                    />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 w-6 p-0"
                                    onClick={() => submitFeedback(message.id, 1)}
                                  >
                                    <ThumbsUp className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 w-6 p-0"
                                    onClick={() => submitFeedback(message.id, -1)}
                                  >
                                    <ThumbsDown className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 w-6 p-0"
                                    onClick={() => {
                                      navigator.clipboard.writeText(part.text)
                                      toast({ title: "Copiado al portapapeles" })
                                    }}
                                  >
                                    <Copy className="h-3 w-3" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          )
                        }

                        const toolMatch = part.type.match(/^tool-(.+)$/)
                        if (toolMatch && "state" in part) {
                          const toolName = toolMatch[1]

                          if (part.state === "input-available" || part.state === "input-streaming") {
                            return (
                              <Card key={index} className="border-blue-200 bg-blue-50 p-2">
                                <div className="flex items-center gap-1.5">
                                  <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                                  <p className="text-xs text-blue-700">
                                    <span className="font-medium">{toolName}</span>
                                  </p>
                                </div>
                              </Card>
                            )
                          }

                          if (part.state === "output-available" && !isCompactMode) {
                            return (
                              <Card key={index} className="border-green-200 bg-green-50 p-2">
                                <p className="text-xs font-medium text-green-700">✓ {toolName}</p>
                              </Card>
                            )
                          }

                          if (part.state === "output-error") {
                            return (
                              <Card key={index} className="border-red-200 bg-red-50 p-2">
                                <p className="text-xs font-medium text-red-700">✗ Error: {toolName}</p>
                              </Card>
                            )
                          }
                        }

                        return null
                      })}
                    </div>

                    {message.role === "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 shadow-sm">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                    )}
                  </div>
                ))}

                {status === "in_progress" && (
                  <div className="flex gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 shadow-sm">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                    <Card className="p-2.5 shadow-sm">
                      <div className="flex items-center gap-1.5 text-xs text-gray-600">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Pensando...
                      </div>
                    </Card>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>
          </ScrollArea>
        </div>

        <div className="border-t bg-white/90 backdrop-blur-sm px-6 py-3 shadow-lg">
          <form onSubmit={handleSubmit} className="mx-auto max-w-5xl">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Escribe tu mensaje..."
                disabled={status === "in_progress"}
                className="flex-1 h-9 text-sm border-gray-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500"
              />
              <Button
                type="submit"
                disabled={!inputValue.trim() || status === "in_progress"}
                size="sm"
                className="bg-gradient-to-r from-blue-500 to-purple-600 shadow-md hover:from-blue-600 hover:to-purple-700"
              >
                {status === "in_progress" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configuración del Asistente</DialogTitle>
            <DialogDescription>Personaliza tu experiencia con el asistente IA</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Modo compacto</label>
              <Button variant="outline" size="sm" onClick={() => setIsCompactMode(!isCompactMode)}>
                {isCompactMode ? "Activado" : "Desactivado"}
              </Button>
            </div>
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Sugerencias automáticas</label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setUserSettings({ ...userSettings, auto_suggestions: !userSettings.auto_suggestions })}
              >
                {userSettings.auto_suggestions ? "Activado" : "Desactivado"}
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setShowSettings(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
