"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface ARLRiskLevelDialogProps {
  open: boolean
  onClose: () => void
  level?: any
}

export function ARLRiskLevelDialog({ open, onClose, level }: ARLRiskLevelDialogProps) {
  const [formData, setFormData] = useState({
    class: "I",
    description: "",
    min_rate: "",
    max_rate: "",
    is_active: true,
  })
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      if (level) {
        setFormData({
          class: level.class,
          description: level.description || "",
          min_rate: (level.min_rate * 100).toString(),
          max_rate: (level.max_rate * 100).toString(),
          is_active: level.is_active ?? true,
        })
      } else {
        setFormData({
          class: "I",
          description: "",
          min_rate: "",
          max_rate: "",
          is_active: true,
        })
      }
    }
  }, [open, level])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const riskLevelData = {
        class: formData.class,
        description: formData.description,
        min_rate: Number.parseFloat(formData.min_rate) / 100,
        max_rate: Number.parseFloat(formData.max_rate) / 100,
        is_active: formData.is_active,
      }

      if (level) {
        const { error } = await supabase
          .from("arl_risk_levels")
          .update(riskLevelData)
          .eq("id", level.id)

        if (error) throw error
        toast.success("Nivel de riesgo actualizado")
      } else {
        const { error } = await supabase
          .from("arl_risk_levels")
          .insert([riskLevelData])

        if (error) throw error
        toast.success("Nivel de riesgo creado")
      }

      onClose()
    } catch (error: any) {
      console.error("Error saving risk level:", error)
      toast.error(`Error: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{level ? "Editar" : "Nuevo"} Nivel de Riesgo ARL</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="class">Clase de Riesgo *</Label>
            <Select
              value={formData.class}
              onValueChange={(value) => setFormData({ ...formData, class: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="I">Clase I - Riesgo Mínimo</SelectItem>
                <SelectItem value="II">Clase II - Riesgo Bajo</SelectItem>
                <SelectItem value="III">Clase III - Riesgo Medio</SelectItem>
                <SelectItem value="IV">Clase IV - Riesgo Alto</SelectItem>
                <SelectItem value="V">Clase V - Riesgo Máximo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={2}
              placeholder="Ej: Actividades de oficina, administrativas"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="min_rate">Tarifa Mínima (%) *</Label>
              <Input
                id="min_rate"
                type="number"
                step="0.001"
                value={formData.min_rate}
                onChange={(e) => setFormData({ ...formData, min_rate: e.target.value })}
                placeholder="0.522"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max_rate">Tarifa Máxima (%) *</Label>
              <Input
                id="max_rate"
                type="number"
                step="0.001"
                value={formData.max_rate}
                onChange={(e) => setFormData({ ...formData, max_rate: e.target.value })}
                placeholder="0.522"
                required
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked as boolean })}
            />
            <Label htmlFor="is_active" className="cursor-pointer">
              Activo
            </Label>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
