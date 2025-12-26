"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, User, Lock, Building2 } from "lucide-react"
import Link from "next/link"

export default function EmployeePortalLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [supabase, setSupabase] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    const client = createBrowserClient()
    if (client) {
      setSupabase(client)
    }
  }, [])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!supabase) {
      setError("Error de conexión. Intenta recargar la página.")
      return
    }

    setError("")
    setLoading(true)

    try {
      // Verificar que el usuario sea un empleado
      const { data: employee, error: employeeError } = await supabase
        .from("employees")
        .select("id, first_name, last_name, email, status")
        .eq("email", email)
        .maybeSingle()

      if (employeeError) {
        console.error("[v0] Error checking employee:", employeeError)
        setError("Error al verificar empleado")
        setLoading(false)
        return
      }

      if (!employee) {
        setError("No se encontró un empleado con este correo electrónico")
        setLoading(false)
        return
      }

      if (employee.status !== "active") {
        setError("Tu cuenta de empleado está inactiva. Contacta a RR.HH.")
        setLoading(false)
        return
      }

      // Intentar login con Supabase Auth
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) {
        console.error("[v0] Sign in error:", signInError)
        setError("Credenciales incorrectas")
        setLoading(false)
        return
      }

      // Redirigir al portal
      router.push("/employee-portal")
    } catch (err) {
      console.error("[v0] Login error:", err)
      setError("Error al iniciar sesión. Intenta nuevamente.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-3 text-center pb-8">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-primary flex items-center justify-center">
              <User className="h-8 w-8 text-primary-foreground" />
            </div>
            <CardTitle className="text-3xl font-bold">Portal de Empleados</CardTitle>
            <CardDescription className="text-base">Ingresa con tus credenciales corporativas</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Correo Electrónico</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="tu.email@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 h-11"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10 pr-10 h-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full h-11" disabled={loading || !supabase}>
                {loading ? "Ingresando..." : "Ingresar al Portal"}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/auth/login"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
              >
                <Building2 className="h-4 w-4" />
                Ir al Portal Administrativo
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Panel - Branding */}
      <div className="hidden lg:flex flex-1 bg-primary p-12 flex-col justify-between text-primary-foreground relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-4">Bienvenido al Portal de Empleados</h1>
          <p className="text-xl opacity-90">Tu espacio personal para gestionar tu información laboral</p>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-foreground/20 flex items-center justify-center flex-shrink-0">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Recibos de Nómina</h3>
                <p className="text-sm opacity-80">Consulta y descarga tus recibos de pago</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-foreground/20 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Solicitar Permisos</h3>
                <p className="text-sm opacity-80">Gestiona tus vacaciones y permisos</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary-foreground/20 flex items-center justify-center flex-shrink-0">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">Registro de Asistencia</h3>
                <p className="text-sm opacity-80">Registra tu entrada y salida diaria</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm opacity-70">Sistema ERP Kyros - Portal de Empleados</div>
      </div>
    </div>
  )
}

import { FileText, Calendar, Clock } from "lucide-react"
