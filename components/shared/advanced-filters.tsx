"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Filter, Save, Star } from "lucide-react"
import { toast } from "sonner"
import { saveFilter, getSavedFilters, type SavedFilter } from "@/lib/saved-filters"

interface AdvancedFiltersProps {
  module: string
  fields: {
    name: string
    label: string
    type: "text" | "select" | "date" | "number"
    options?: { value: string; label: string }[]
  }[]
  onApplyFilters: (filters: Record<string, any>) => void
}

export function AdvancedFilters({ module, fields, onApplyFilters }: AdvancedFiltersProps) {
  const [open, setOpen] = useState(false)
  const [filters, setFilters] = useState<Record<string, any>>({})
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([])
  const [filterName, setFilterName] = useState("")
  const [showSaveDialog, setShowSaveDialog] = useState(false)

  const loadSavedFilters = async () => {
    const filters = await getSavedFilters(module)
    setSavedFilters(filters)
  }

  const handleApply = () => {
    onApplyFilters(filters)
    setOpen(false)
    toast.success("Filtros aplicados")
  }

  const handleClear = () => {
    setFilters({})
    onApplyFilters({})
    toast.info("Filtros limpiados")
  }

  const handleSaveFilter = async () => {
    if (!filterName.trim()) {
      toast.error("Ingresa un nombre para el filtro")
      return
    }

    try {
      await saveFilter(filterName, module, filters, false)
      toast.success("Filtro guardado")
      setFilterName("")
      setShowSaveDialog(false)
      loadSavedFilters()
    } catch (error) {
      toast.error("Error al guardar filtro")
    }
  }

  const handleLoadFilter = (savedFilter: SavedFilter) => {
    setFilters(savedFilter.filters)
    onApplyFilters(savedFilter.filters)
    setOpen(false)
    toast.success(`Filtro "${savedFilter.name}" aplicado`)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" onClick={loadSavedFilters}>
          <Filter className="h-4 w-4 mr-2" />
          Filtros Avanzados
        </Button>
      </SheetTrigger>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filtros Avanzados</SheetTitle>
          <SheetDescription>Configura filtros personalizados para esta vista</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {/* Filtros guardados */}
          {savedFilters.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Filtros Guardados</Label>
              <div className="space-y-2">
                {savedFilters.map((savedFilter) => (
                  <Button
                    key={savedFilter.id}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start bg-transparent"
                    onClick={() => handleLoadFilter(savedFilter)}
                  >
                    {savedFilter.is_default && <Star className="h-4 w-4 mr-2 fill-yellow-400 text-yellow-400" />}
                    {savedFilter.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Campos de filtro dinámicos */}
          {fields.map((field) => (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>
              {field.type === "select" ? (
                <Select
                  value={filters[field.name] || ""}
                  onValueChange={(value) => setFilters({ ...filters, [field.name]: value })}
                >
                  <SelectTrigger id={field.name}>
                    <SelectValue placeholder={`Seleccionar ${field.label.toLowerCase()}`} />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  id={field.name}
                  type={field.type}
                  value={filters[field.name] || ""}
                  onChange={(e) => setFilters({ ...filters, [field.name]: e.target.value })}
                  placeholder={`Filtrar por ${field.label.toLowerCase()}`}
                />
              )}
            </div>
          ))}

          {/* Guardar filtro */}
          {Object.keys(filters).length > 0 && (
            <div className="pt-4 border-t space-y-2">
              {showSaveDialog ? (
                <div className="space-y-2">
                  <Label htmlFor="filter-name">Nombre del Filtro</Label>
                  <Input
                    id="filter-name"
                    value={filterName}
                    onChange={(e) => setFilterName(e.target.value)}
                    placeholder="Ej: Productos con stock bajo"
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSaveFilter}>
                      Guardar
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setShowSaveDialog(false)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full bg-transparent"
                  onClick={() => setShowSaveDialog(true)}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Guardar este filtro
                </Button>
              )}
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex gap-2 pt-4">
            <Button onClick={handleApply} className="flex-1">
              Aplicar Filtros
            </Button>
            <Button variant="outline" onClick={handleClear}>
              Limpiar
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
