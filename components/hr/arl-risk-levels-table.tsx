"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, Trash2 } from 'lucide-react'
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface ARLRiskLevelsTableProps {
  onEdit: (level: any) => void
}

export function ARLRiskLevelsTable({ onEdit }: ARLRiskLevelsTableProps) {
  const [levels, setLevels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadLevels()
  }, [])

  const loadLevels = async () => {
    try {
      const { data, error } = await supabase
        .from("arl_risk_levels")
        .select("*")
        .order("class")

      if (error) throw error
      setLevels(data || [])
    } catch (error: any) {
      console.error("Error loading ARL levels:", error)
      toast.error("Error al cargar niveles de riesgo")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este nivel de riesgo?")) return

    try {
      const { error } = await supabase.from("arl_risk_levels").delete().eq("id", id)

      if (error) throw error
      toast.success("Nivel eliminado correctamente")
      loadLevels()
    } catch (error: any) {
      console.error("Error deleting level:", error)
      toast.error("Error al eliminar nivel")
    }
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Clase</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead>Tarifa Mínima</TableHead>
            <TableHead>Tarifa Máxima</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {levels.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                No hay niveles de riesgo registrados
              </TableCell>
            </TableRow>
          ) : (
            levels.map((level) => (
              <TableRow key={level.id}>
                <TableCell className="font-medium">Clase {level.class}</TableCell>
                <TableCell>{level.description}</TableCell>
                <TableCell>{(level.min_rate * 100).toFixed(3)}%</TableCell>
                <TableCell>{(level.max_rate * 100).toFixed(3)}%</TableCell>
                <TableCell>
                  <Badge variant={level.is_active ? "default" : "secondary"}>
                    {level.is_active ? "Activo" : "Inactivo"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button variant="ghost" size="icon" onClick={() => onEdit(level)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(level.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
