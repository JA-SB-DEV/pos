import { redirect } from 'next/navigation'
import { createServerClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from 'lucide-react'
import Link from "next/link"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default async function PayrollCalculatePage({ params }: { params: { id: string } }) {
  const supabase = await createServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: employee, error: employeeError } = await supabase
    .from("employees")
    .select("*")
    .eq("email", user.email)
    .maybeSingle()

  if (employeeError || !employee) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Cálculo de Nómina</h1>
            <p className="text-muted-foreground">Calcula tu desprendible de pago</p>
          </div>
        </div>

        <Alert variant="destructive">
          <AlertDescription>
            No se encontró un empleado asociado a tu cuenta de usuario. Por favor contacta al departamento de
            Recursos Humanos para que te registren correctamente en el sistema.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Información de Usuario</CardTitle>
            <CardDescription>Tu información de autenticación</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <span className="text-sm text-muted-foreground">Email:</span>
                <p className="font-medium">{user.email}</p>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Usuario ID:</span>
                <p className="font-mono text-sm">{user.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <Button asChild>
            <Link href="/dashboard">Volver al Dashboard</Link>
          </Button>
        </div>
      </div>
    )
  }

  // For now, we'll show the employee info
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Cálculo de Nómina</h1>
          <p className="text-muted-foreground">Desprendible de pago para el período</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Información del Empleado</CardTitle>
          <CardDescription>Tus datos registrados en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <span className="text-sm text-muted-foreground">Nombre:</span>
              <p className="font-medium">
                {employee.first_name} {employee.last_name}
              </p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Código:</span>
              <p className="font-medium">{employee.employee_code}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Cargo:</span>
              <p className="font-medium">{employee.position}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Departamento:</span>
              <p className="font-medium">{employee.department}</p>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">Salario:</span>
              <p className="font-medium">${employee.salary?.toLocaleString("es-CO")}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Alert>
        <AlertDescription>
          El cálculo de nómina para períodos específicos se realiza desde el módulo de Recursos Humanos.
          Ve a <Link href="/dashboard/hr/payroll/periods" className="underline font-medium">Períodos de Nómina</Link> para ver tus desprendibles de pago.
        </AlertDescription>
      </Alert>
    </div>
  )
}
