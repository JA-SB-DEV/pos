"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

interface ProductDialogProps {
  open: boolean
  onClose: () => void
  product?: any
}

export function ProductDialog({ open, onClose, product }: ProductDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    product_code: "",
    category_id: "",
    supplier_id: "", // Agregado campo de proveedor
    purchase_price: "",
    sale_price: "",
    tax_rate: "0.19", // IVA 19%
    stock_quantity: "",
    min_stock_level: "",
    unit: "unit",
    status: "active",
  })
  const [categories, setCategories] = useState<any[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([]) // Agregado estado para proveedores
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (open) {
      loadCategories()
      loadSuppliers() // Cargar proveedores al abrir el diálogo
      if (product) {
        setFormData({
          name: product.name || "",
          description: product.description || "",
          product_code: product.product_code || "",
          category_id: product.category_id || "",
          supplier_id: product.supplier_id || "", // Cargar proveedor del producto
          purchase_price: product.purchase_price?.toString() || "",
          sale_price: product.sale_price?.toString() || "",
          tax_rate: product.tax_rate?.toString() || "0.19",
          stock_quantity: product.stock_quantity?.toString() || "",
          min_stock_level: product.min_stock_level?.toString() || "",
          unit: product.unit || "unit",
          status: product.status || "active",
        })
      } else {
        generateProductCode()
      }
    }
  }, [open, product])

  const loadCategories = async () => {
    const { data } = await supabase.from("product_categories").select("*").order("name")
    setCategories(data || [])
  }

  const loadSuppliers = async () => {
    const { data } = await supabase
      .from("suppliers")
      .select("id, company_name")
      .eq("status", "active")
      .order("company_name")
    setSuppliers(data || [])
  }

  const generateProductCode = async () => {
    const { count } = await supabase.from("products").select("*", { count: "exact", head: true })

    const nextNumber = (count || 0) + 1
    setFormData((prev) => ({ ...prev, product_code: `PRD-${nextNumber.toString().padStart(5, "0")}` }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("No autenticado")

      if (!formData.supplier_id) {
        toast.error("Debes seleccionar un proveedor")
        setLoading(false)
        return
      }

      const productData = {
        ...formData,
        purchase_price: Number.parseFloat(formData.purchase_price),
        sale_price: Number.parseFloat(formData.sale_price),
        tax_rate: Number.parseFloat(formData.tax_rate),
        stock_quantity: Number.parseInt(formData.stock_quantity),
        min_stock_level: Number.parseInt(formData.min_stock_level),
        created_by: user.id,
      }

      if (product) {
        const { error } = await supabase.from("products").update(productData).eq("id", product.id)

        if (error) throw error
        toast.success("Producto actualizado correctamente")
      } else {
        const { error } = await supabase.from("products").insert([productData])

        if (error) throw error
        toast.success("Producto creado correctamente")
      }

      onClose()
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? "Editar" : "Nuevo"} Producto</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="product_code">Código</Label>
              <Input
                id="product_code"
                value={formData.product_code}
                onChange={(e) => setFormData({ ...formData, product_code: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Nombre *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category_id">Categoría *</Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supplier_id">Proveedor *</Label>
              <Select
                value={formData.supplier_id}
                onValueChange={(value) => setFormData({ ...formData, supplier_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.company_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchase_price">Precio Compra *</Label>
              <Input
                id="purchase_price"
                type="number"
                step="0.01"
                value={formData.purchase_price}
                onChange={(e) => setFormData({ ...formData, purchase_price: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sale_price">Precio Venta *</Label>
              <Input
                id="sale_price"
                type="number"
                step="0.01"
                value={formData.sale_price}
                onChange={(e) => setFormData({ ...formData, sale_price: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax_rate">IVA (%)</Label>
              <Input
                id="tax_rate"
                type="number"
                step="0.01"
                value={Number.parseFloat(formData.tax_rate) * 100}
                onChange={(e) =>
                  setFormData({ ...formData, tax_rate: (Number.parseFloat(e.target.value) / 100).toString() })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock_quantity">Stock Actual *</Label>
              <Input
                id="stock_quantity"
                type="number"
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="min_stock_level">Stock Mínimo</Label>
              <Input
                id="min_stock_level"
                type="number"
                value={formData.min_stock_level}
                onChange={(e) => setFormData({ ...formData, min_stock_level: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit">Unidad</Label>
              <Select value={formData.unit} onValueChange={(value) => setFormData({ ...formData, unit: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unit">Unidad</SelectItem>
                  <SelectItem value="kg">Kilogramo</SelectItem>
                  <SelectItem value="liter">Litro</SelectItem>
                  <SelectItem value="box">Caja</SelectItem>
                </SelectContent>
              </Select>
            </div>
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
