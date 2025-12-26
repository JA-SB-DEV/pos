"use client"

import type React from "react"

import { useEffect, useState, useCallback } from "react"
import { createBrowserClient } from "@/lib/supabase/client"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Calendar, DollarSign, GripVertical, MoreHorizontal, Edit, Trash2, Eye } from "lucide-react"
import { useCurrency } from "@/lib/contexts/currency-context"
import { CreateOpportunityDialog } from "./create-opportunity-dialog"
import { useToast } from "@/hooks/use-toast"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface Stage {
  id: string
  name: string
  stage_order: number
  color: string
  probability: number
}

interface Opportunity {
  id: string
  opportunity_number: string
  title: string
  value: number
  customer: { company_name: string; contact_name: string } | null
  assigned_to: { full_name: string } | null
  expected_close_date: string
  lead_score: number
  stage_id: string
}

export function PipelineBoard() {
  const [stages, setStages] = useState<Stage[]>([])
  const [opportunities, setOpportunities] = useState<Record<string, Opportunity[]>>({})
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [draggedOpp, setDraggedOpp] = useState<Opportunity | null>(null)
  const [dragOverStage, setDragOverStage] = useState<string | null>(null)
  const { formatAmount } = useCurrency()
  const { toast } = useToast()

  const supabase = createBrowserClient()

  const loadPipeline = useCallback(async () => {
    try {
      console.log("[v0] Loading pipeline...")

      // Cargar etapas
      const { data: stagesData, error: stagesError } = await supabase
        .from("crm_pipeline_stages")
        .select("*")
        .eq("is_active", true)
        .order("stage_order")

      if (stagesError) {
        console.error("[v0] Error loading stages:", stagesError)
        throw stagesError
      }

      console.log("[v0] Loaded stages:", stagesData?.length || 0)

      // Cargar oportunidades - sin el join problemático
      const { data: oppsData, error: oppsError } = await supabase
        .from("crm_opportunities")
        .select(`
          *,
          customer:customers(company_name, contact_name)
        `)
        .eq("status", "open")
        .order("created_at", { ascending: false })

      if (oppsError) {
        console.error("[v0] Error loading opportunities:", oppsError)
        throw oppsError
      }

      console.log("[v0] Loaded opportunities:", oppsData?.length || 0)

      // Organizar oportunidades por etapa
      const oppsByStage: Record<string, Opportunity[]> = {}
      stagesData?.forEach((stage) => {
        oppsByStage[stage.id] = oppsData?.filter((opp) => opp.stage_id === stage.id) || []
      })

      setStages(stagesData || [])
      setOpportunities(oppsByStage)
    } catch (error) {
      console.error("[v0] Error loading pipeline:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo cargar el pipeline",
      })
    } finally {
      setLoading(false)
    }
  }, [supabase, toast])

  useEffect(() => {
    loadPipeline()
  }, [loadPipeline])

  const handleDragStart = (e: React.DragEvent, opp: Opportunity) => {
    setDraggedOpp(opp)
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", opp.id)
  }

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDragOverStage(stageId)
  }

  const handleDragLeave = () => {
    setDragOverStage(null)
  }

  const handleDrop = async (e: React.DragEvent, targetStageId: string) => {
    e.preventDefault()
    setDragOverStage(null)

    if (!draggedOpp || draggedOpp.stage_id === targetStageId) {
      setDraggedOpp(null)
      return
    }

    const targetStage = stages.find((s) => s.id === targetStageId)

    try {
      // Update in database
      const { error } = await supabase
        .from("crm_opportunities")
        .update({
          stage_id: targetStageId,
          probability: targetStage?.probability || 0,
          updated_at: new Date().toISOString(),
        })
        .eq("id", draggedOpp.id)

      if (error) throw error

      // Update local state optimistically
      setOpportunities((prev) => {
        const newOpps = { ...prev }
        // Remove from old stage
        newOpps[draggedOpp.stage_id] = newOpps[draggedOpp.stage_id].filter((o) => o.id !== draggedOpp.id)
        // Add to new stage
        const updatedOpp = { ...draggedOpp, stage_id: targetStageId }
        newOpps[targetStageId] = [updatedOpp, ...(newOpps[targetStageId] || [])]
        return newOpps
      })

      toast({
        title: "Oportunidad movida",
        description: `"${draggedOpp.title}" movida a ${targetStage?.name}`,
      })
    } catch (error) {
      console.error("[v0] Error moving opportunity:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo mover la oportunidad",
      })
    }

    setDraggedOpp(null)
  }

  const handleDragEnd = () => {
    setDraggedOpp(null)
    setDragOverStage(null)
  }

  const handleDeleteOpportunity = async (opp: Opportunity) => {
    if (!confirm(`¿Eliminar "${opp.title}"?`)) return

    try {
      const { error } = await supabase.from("crm_opportunities").delete().eq("id", opp.id)

      if (error) throw error

      setOpportunities((prev) => ({
        ...prev,
        [opp.stage_id]: prev[opp.stage_id].filter((o) => o.id !== opp.id),
      }))

      toast({
        title: "Oportunidad eliminada",
        description: `"${opp.title}" ha sido eliminada`,
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo eliminar la oportunidad",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="flex-shrink-0 w-80 p-4 animate-pulse">
            <div className="h-6 bg-muted rounded w-24 mb-4" />
            <div className="space-y-3">
              <div className="h-24 bg-muted rounded" />
              <div className="h-24 bg-muted rounded" />
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="flex gap-4 overflow-x-auto pb-4 min-h-[600px]">
        {stages.map((stage) => {
          const stageOpps = opportunities[stage.id] || []
          const stageValue = stageOpps.reduce((sum, opp) => sum + (opp.value || 0), 0)
          const isDragOver = dragOverStage === stage.id

          return (
            <div
              key={stage.id}
              className={cn(
                "flex-shrink-0 w-80 rounded-xl transition-all duration-200",
                isDragOver && "ring-2 ring-primary ring-offset-2",
              )}
              onDragOver={(e) => handleDragOver(e, stage.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, stage.id)}
            >
              <Card
                className="h-full p-4 space-y-4 bg-card/50 backdrop-blur-sm"
                style={{ borderTopColor: stage.color, borderTopWidth: "4px" }}
              >
                {/* Stage Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{stage.name}</h3>
                      <Badge
                        variant="secondary"
                        className="text-xs"
                        style={{ backgroundColor: `${stage.color}20`, color: stage.color }}
                      >
                        {stageOpps.length}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{formatAmount(stageValue)}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {stage.probability}%
                  </Badge>
                </div>

                {/* Opportunities List */}
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                  {stageOpps.length === 0 ? (
                    <div
                      className={cn(
                        "border-2 border-dashed rounded-lg p-6 text-center text-muted-foreground text-sm transition-colors",
                        isDragOver && "border-primary bg-primary/5",
                      )}
                    >
                      {isDragOver ? "Soltar aquí" : "Sin oportunidades"}
                    </div>
                  ) : (
                    stageOpps.map((opp) => (
                      <Card
                        key={opp.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, opp)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                          "p-3 cursor-grab active:cursor-grabbing hover:shadow-lg transition-all duration-200 group",
                          draggedOpp?.id === opp.id && "opacity-50 scale-95",
                        )}
                      >
                        <div className="space-y-2">
                          {/* Header with drag handle and menu */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2 flex-1">
                              <GripVertical className="h-4 w-4 text-muted-foreground/50 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm truncate">{opp.title}</h4>
                                <p className="text-xs text-muted-foreground truncate">
                                  {opp.customer?.company_name || opp.customer?.contact_name || "Sin cliente"}
                                </p>
                              </div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Ver detalles
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteOpportunity(opp)}>
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Eliminar
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>

                          {/* Value and Date */}
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1 font-medium text-foreground">
                              <DollarSign className="h-3 w-3" />
                              {formatAmount(opp.value)}
                            </div>
                            {opp.expected_close_date && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(opp.expected_close_date).toLocaleDateString("es-CO", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </div>
                            )}
                          </div>

                          {/* Lead Score */}
                          {opp.lead_score > 0 && (
                            <div className="flex items-center justify-between">
                              <div className="h-1.5 flex-1 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{
                                    width: `${Math.min(opp.lead_score, 100)}%`,
                                    backgroundColor: stage.color,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground ml-2">{opp.lead_score}</span>
                            </div>
                          )}
                        </div>
                      </Card>
                    ))
                  )}
                </div>

                {/* Add Button */}
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-transparent hover:bg-primary/5"
                  onClick={() => setShowCreateDialog(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva Oportunidad
                </Button>
              </Card>
            </div>
          )
        })}
      </div>

      <CreateOpportunityDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} onSuccess={loadPipeline} />
    </>
  )
}
