"use client"

import type React from "react"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, Building2, User, MapPin } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

interface PageProps {
  params: Promise<{ id: string }>
}

interface Supplier {
  id: string
  supplier_code: string
  company_name: string
  contact_name: string
  email: string
  phone: string
  tax_id: string
  address: string
  city: string
  state: string
  postal_code: string
  country: string
  status: string
  payment_terms: number | null
  website: string
  notes: string
}

export default function EditSupplierPage({ params }: PageProps) {
  const { id } = use(params)
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [supplier, setSupplier] = useState<Supplier | null>(null)

  useEffect(() => {
    loadSupplier()
  }, [id])

  const loadSupplier = async () => {
    const supabase = createBrowserClient()

    const { data, error } = await supabase.from("suppliers").select("*").eq("id", id).single()

    if (error) {
      console.error("Error loading supplier:", error)
      toast.error("Error al cargar el proveedor")
      router.push("/dashboard/purchases/suppliers")
      return
    }

    setSupplier(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supplier) return

    setSaving(true)
    const supabase = createBrowserClient()

    try {
      const { error } = await supabase
        .from("suppliers")
        .update({
          company_name: supplier.company_name,
          contact_name: supplier.contact_name || null,
          email: supplier.email || null,
          phone: supplier.phone || null,
          tax_id: supplier.tax_id || null,
          address: supplier.address || null,
          city: supplier.city || null,
          state: supplier.state || null,
          postal_code: supplier.postal_code || null,
          country: supplier.country || null,
          status: supplier.status,
          payment_terms: supplier.payment_terms,
          website: supplier.website || null,
          notes: supplier.notes || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)

      if (error) throw error

      toast.success("Proveedor actualizado correctamente")
      router.push(`/dashboard/purchases/suppliers/${id}`)
    } catch (error: any) {
      console.error("Error updating supplier:", error)
      toast.error(error.message || "Error al actualizar el proveedor")
    } finally {
      setSaving(false)
    }
  }

  const updateField = (field: keyof Supplier, value: any) => {
    if (!supplier) return
    setSupplier({ ...supplier, [field]: value })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!supplier) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href={`/dashboard/purchases/suppliers/${id}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Editar Proveedor</h1>
          <p className="text-muted-foreground">Código: {supplier.supplier_code}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Información de la Empresa
            </CardTitle>
            <CardDescription>Datos principales del proveedor</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company_name">Nombre de la Empresa *</Label>
              <Input
                id="company_name"
                value={supplier.company_name}
                onChange={(e) => updateField("company_name", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tax_id">NIT / RUT</Label>
              <Input
                id="tax_id"
                value={supplier.tax_id || ""}
                onChange={(e) => updateField("tax_id", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Sitio Web</Label>
              <Input
                id="website"
                type="url"
                value={supplier.website || ""}
                onChange={(e) => updateField("website", e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment_terms">Términos de Pago (días)</Label>
              <Input
                id="payment_terms"
                type="number"
                value={supplier.payment_terms || ""}
                onChange={(e) => updateField("payment_terms", e.target.value ? Number.parseInt(e.target.value) : null)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <Select value={supplier.status} onValueChange={(value) => updateField("status", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Activo</SelectItem>
                  <SelectItem value="inactive">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Información de Contacto
            </CardTitle>
            <CardDescription>Datos de contacto del proveedor</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact_name">Nombre de Contacto</Label>
              <Input
                id="contact_name"
                value={supplier.contact_name || ""}
                onChange={(e) => updateField("contact_name", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={supplier.email || ""}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input id="phone" value={supplier.phone || ""} onChange={(e) => updateField("phone", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Dirección
            </CardTitle>
            <CardDescription>Ubicación del proveedor</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="address">Dirección</Label>
              <Input
                id="address"
                value={supplier.address || ""}
                onChange={(e) => updateField("address", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="city">Ciudad</Label>
              <Input id="city" value={supplier.city || ""} onChange={(e) => updateField("city", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">Departamento / Estado</Label>
              <Input id="state" value={supplier.state || ""} onChange={(e) => updateField("state", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postal_code">Código Postal</Label>
              <Input
                id="postal_code"
                value={supplier.postal_code || ""}
                onChange={(e) => updateField("postal_code", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">País</Label>
              <Input
                id="country"
                value={supplier.country || ""}
                onChange={(e) => updateField("country", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notas Adicionales</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={supplier.notes || ""}
              onChange={(e) => updateField("notes", e.target.value)}
              placeholder="Información adicional sobre el proveedor..."
              rows={4}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </div>
      </form>
    </div>
  )
}
