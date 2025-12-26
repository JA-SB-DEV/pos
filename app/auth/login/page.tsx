"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "sonner"
import Link from "next/link"
import { Building2, Lock, Mail, AlertCircle, FileText } from "lucide-react"
import type { SupabaseClient } from "@supabase/supabase-js"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [resetEmail, setResetEmail] = useState("")
  const [resetLoading, setResetLoading] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [brochureDialogOpen, setBrochureDialogOpen] = useState(false)
  const [brochureEmail, setBrochureEmail] = useState("")
  const [brochureLoading, setBrochureLoading] = useState(false)
  const [brochureSent, setBrochureSent] = useState(false)
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null)
  const router = useRouter()

  useEffect(() => {
    const client = createClient()
    setSupabase(client)
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!supabase) {
      toast.error("Error de conexión con el servidor")
      return
    }

    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          throw new Error("Credenciales incorrectas. Verifica tu email y contraseña.")
        }
        if (error.message.includes("Email not confirmed")) {
          throw new Error("Tu correo no ha sido confirmado. Revisa tu bandeja de entrada.")
        }
        throw error
      }

      if (data.session) {
        toast.success("¡Bienvenido!")
        await new Promise((resolve) => setTimeout(resolve, 100))
        window.location.href = "/dashboard"
      }
    } catch (error: any) {
      if (error.message === "Failed to fetch" || error.name === "TypeError") {
        toast.error("Error de conexión. Verifica tu conexión a internet e intenta de nuevo.", {
          icon: <AlertCircle className="w-5 h-5 text-red-500" />,
          duration: 5000,
        })
      } else {
        toast.error(error.message || "Error al iniciar sesión")
      }
      setLoading(false)
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!supabase) {
      toast.error("Error de conexión con el servidor")
      return
    }

    setResetLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || window.location.origin}/auth/reset-password`,
      })

      if (error) throw error

      toast.success("Se ha enviado un correo para recuperar tu contraseña")
      setResetDialogOpen(false)
      setResetEmail("")
    } catch (error: any) {
      if (error.message === "Failed to fetch") {
        toast.error("Error de conexión. Verifica tu internet.")
      } else {
        toast.error(error.message || "Error al enviar correo de recuperación")
      }
    } finally {
      setResetLoading(false)
    }
  }

  const handleSendBrochure = async (e: React.FormEvent) => {
    e.preventDefault()
    setBrochureLoading(true)

    try {
      const response = await fetch("/api/send-brochure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: brochureEmail }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al enviar")
      }

      setBrochureSent(true)
      toast.success("¡Información enviada! Revisa tu correo electrónico")

      // Reset after 3 seconds
      setTimeout(() => {
        setBrochureDialogOpen(false)
        setBrochureEmail("")
        setBrochureSent(false)
      }, 3000)
    } catch (error: any) {
      toast.error(error.message || "Error al enviar la información")
    } finally {
      setBrochureLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Columna izquierda - Formulario */}
      <div className="flex-1 flex items-center justify-center p-8 relative">
        <div className="w-full max-w-md space-y-8 relative z-10">
          {/* Logo y título */}
          <div className="space-y-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <span className="text-2xl font-bold text-slate-900 dark:text-white">Kyros ERP</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Bienvenido de nuevo</h1>
            <p className="text-base text-slate-600 dark:text-slate-400">
              Ingresa tus credenciales para acceder al sistema
            </p>
          </div>

          {/* Formulario */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Correo corporativo
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="nombre@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 pl-11 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:border-blue-600 dark:focus:border-blue-500 rounded-lg"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Contraseña
                </Label>
                <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="text-sm text-blue-700 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors"
                    >
                      Recuperar contraseña
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Recuperar contraseña</DialogTitle>
                      <DialogDescription>
                        Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handlePasswordReset} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="reset-email">Correo electrónico</Label>
                        <Input
                          id="reset-email"
                          type="email"
                          placeholder="tu@empresa.com"
                          value={resetEmail}
                          onChange={(e) => setResetEmail(e.target.value)}
                          required
                          className="h-11"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-slate-900 hover:bg-slate-800" disabled={resetLoading}>
                        {resetLoading ? "Enviando..." : "Enviar correo"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 pl-11 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 focus:border-blue-600 dark:focus:border-blue-500 rounded-lg"
                />
              </div>
            </div>

            {/* Botón de Login */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg shadow-sm transition-all duration-200"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verificando...
                </span>
              ) : (
                "Iniciar sesión"
              )}
            </Button>

            {/* Link a registro */}
            <p className="text-center text-sm text-slate-600 dark:text-slate-400">
              ¿No tienes una cuenta?{" "}
              <Link href="/auth/signup" className="text-blue-700 dark:text-blue-400 hover:underline font-semibold">
                Registrar empresa
              </Link>
            </p>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <Dialog
                open={brochureDialogOpen}
                onOpenChange={(open) => {
                  setBrochureDialogOpen(open)
                  if (!open) {
                    setBrochureEmail("")
                    setBrochureSent(false)
                  }
                }}
              >
                <DialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-11 border-slate-200 hover:bg-slate-50 text-slate-700 bg-transparent"
                  >
                    <FileText className="w-5 h-5 mr-2 text-slate-500" />
                    Solicitar información corporativa
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Información Corporativa Kyros ERP</DialogTitle>
                    <DialogDescription>
                      Recibe el brochure completo con detalles técnicos y funcionales del sistema.
                      <strong className="block mt-2 text-slate-700 dark:text-slate-300">
                        Este formulario es solo informativo y NO creará una cuenta.
                      </strong>
                    </DialogDescription>
                  </DialogHeader>
                  {brochureSent ? (
                    <div className="py-8 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">¡Enviado!</h3>
                      <p className="text-slate-600 dark:text-slate-400 mt-2">
                        Revisa tu bandeja de entrada en {brochureEmail}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSendBrochure} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="brochure-email">Correo electrónico</Label>
                        <Input
                          id="brochure-email"
                          type="email"
                          placeholder="tu@empresa.com"
                          value={brochureEmail}
                          onChange={(e) => setBrochureEmail(e.target.value)}
                          required
                          className="h-11"
                        />
                        <p className="text-xs text-slate-500">
                          Solo enviaremos la información solicitada, sin crear cuenta.
                        </p>
                      </div>
                      <Button type="submit" className="w-full bg-slate-900" disabled={brochureLoading}>
                        {brochureLoading ? (
                          <span className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Enviando...
                          </span>
                        ) : (
                          "Solicitar información"
                        )}
                      </Button>
                    </form>
                  )}
                </DialogContent>
              </Dialog>
            </div>
          </form>
        </div>
      </div>

      {/* Columna derecha - Visual */}
      <div className="hidden lg:flex flex-1 bg-slate-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px), 
                              linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)`,
              backgroundSize: "50px 50px",
            }}
          />
        </div>

        <div className="relative z-10 text-center space-y-8 max-w-lg">
          <div className="w-24 h-24 mx-auto bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10">
            <Building2 className="w-12 h-12 text-white" />
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-white leading-tight font-jakarta">
              Gestión Empresarial Inteligente
            </h2>
            <p className="text-lg text-slate-300 font-light">
              Optimiza procesos, controla inventarios y toma decisiones basadas en datos reales.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-8">
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
              <div className="text-2xl font-bold text-white">ERP</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Integral</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
              <div className="text-2xl font-bold text-white">CRM</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Avanzado</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-4 border border-white/10">
              <div className="text-2xl font-bold text-white">SaaS</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Cloud</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
