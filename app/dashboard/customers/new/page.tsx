"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

export default function NewCustomerPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [customerType, setCustomerType] = useState<"individual" | "business">("individual")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createBrowserClient()

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

    if (sessionError) {
      console.error("[v0] Session error:", sessionError)
      toast.error("Error de sesión. Por favor, inicia sesión nuevamente.")
      setLoading(false)
      return
    }

    if (!sessionData.session) {
      console.error("[v0] No active session found")
      toast.error("No hay sesión activa. Por favor, inicia sesión.")
      router.push("/login")
      setLoading(false)
      return
    }

    const user = sessionData.session.user

    const taxId = formData.get("tax_id") as string

    const { data: existingCustomers, error: checkError } = await supabase
      .from("customers")
      .select("id")
      .eq("tax_id", taxId)
      .limit(1)

    if (checkError) {
      console.error("[v0] Error checking existing customer:", checkError)
    }

    if (existingCustomers && existingCustomers.length > 0) {
      toast.error("Ya existe un cliente con este número de identificación")
      setLoading(false)
      return
    }

    const { count, error: countError } = await supabase.from("customers").select("*", { count: "exact", head: true })

    if (countError) {
      console.error("[v0] Error getting customer count:", countError)
    }

    const customerCode = `CLI-${String((count || 0) + 1).padStart(5, "0")}`

    const customerData = {
      customer_type: customerType,
      contact_name: formData.get("contact_name") as string,
      company_name:
        customerType === "business"
          ? (formData.get("company_name") as string)
          : (formData.get("contact_name") as string),
      email: (formData.get("email") as string) || null,
      phone: (formData.get("phone") as string) || null,
      mobile: (formData.get("mobile") as string) || null,
      address: (formData.get("address") as string) || null,
      city: (formData.get("city") as string) || null,
      state: (formData.get("state") as string) || null,
      postal_code: (formData.get("postal_code") as string) || null,
      country: (formData.get("country") as string) || "Colombia",
      tax_id: taxId,
      website: (formData.get("website") as string) || null,
      notes: (formData.get("notes") as string) || null,
      status: "active",
      payment_terms: Number.parseInt(formData.get("payment_terms") as string) || 30,
      credit_limit: Number.parseFloat(formData.get("credit_limit") as string) || 0,
      created_by: user.id,
      customer_code: customerCode,
    }

    const { data, error } = await supabase.from("customers").insert(customerData).select()

    if (error) {
      console.error("[v0] Error creating customer - Full error:", error)
      console.error("[v0] Error message:", error.message)
      console.error("[v0] Error code:", error.code)
      console.error("[v0] Error details:", error.details)
      console.error("[v0] Error hint:", error.hint)
      console.error("[v0] Customer data attempted:", JSON.stringify(customerData, null, 2))

      if (error.code === "23505") {
        toast.error("Ya existe un cliente con este número de identificación")
      } else if (error.code === "42501") {
        toast.error("No tienes permisos para crear clientes")
      } else if (error.message) {
        toast.error(`Error al crear el cliente: ${error.message}`)
      } else {
        toast.error("Error al crear el cliente. Verifica los datos e intenta nuevamente.")
      }
      setLoading(false)
      return
    }

    toast.success("Cliente creado exitosamente")
    router.push("/dashboard/customers")
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/customers">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Nuevo Cliente</h1>
          <p className="text-muted-foreground">Registra un nuevo cliente en el sistema</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Tipo de Cliente</CardTitle>
              <CardDescription>Selecciona si es persona natural o jurídica</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={customerType} onValueChange={(value: "individual" | "business") => setCustomerType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="individual">Persona Natural</SelectItem>
                  <SelectItem value="business">Persona Jurídica (Empresa)</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {customerType === "business" && (
                <div className="grid gap-2">
                  <Label htmlFor="company_name">
                    Razón Social <span className="text-red-500">*</span>
                  </Label>
                  <Input id="company_name" name="company_name" required />
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="contact_name">
                  {customerType === "business" ? "Representante Legal" : "Nombre Completo"}{" "}
                  <span className="text-red-500">*</span>
                </Label>
                <Input id="contact_name" name="contact_name" required />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="tax_id">
                  {customerType === "business" ? "NIT" : "Cédula"} <span className="text-red-500">*</span>
                </Label>
                <Input id="tax_id" name="tax_id" required />
              </div>

              <div className="grid gap-2 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input id="email" name="email" type="email" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input id="phone" name="phone" />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="mobile">Móvil</Label>
                <Input id="mobile" name="mobile" />
              </div>

              {customerType === "business" && (
                <div className="grid gap-2">
                  <Label htmlFor="website">Sitio Web</Label>
                  <Input id="website" name="website" placeholder="https://" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dirección</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="address">Dirección</Label>
                <Input id="address" name="address" />
              </div>

              <div className="grid gap-2 md:grid-cols-3">
                <div className="grid gap-2">
                  <Label htmlFor="city">Ciudad</Label>
                  <Input id="city" name="city" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="state">Departamento</Label>
                  <Input id="state" name="state" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="postal_code">Código Postal</Label>
                  <Input id="postal_code" name="postal_code" />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="country">País</Label>
                <Input id="country" name="country" defaultValue="Colombia" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Condiciones Comerciales</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-2 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="payment_terms">Plazo de Pago (días)</Label>
                  <Input id="payment_terms" name="payment_terms" type="number" defaultValue="30" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="credit_limit">Límite de Crédito (COP)</Label>
                  <Input id="credit_limit" name="credit_limit" type="number" defaultValue="0" />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea id="notes" name="notes" rows={3} />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-2 justify-end">
            <Link href="/dashboard/customers">
              <Button type="button" variant="outline">
                Cancelar
              </Button>
            </Link>
            <Button type="submit" disabled={loading}>
              {loading ? "Guardando..." : "Crear Cliente"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
