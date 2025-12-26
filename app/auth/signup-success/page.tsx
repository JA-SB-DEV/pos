import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { CheckCircle2, MailOpen } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <Card className="w-full max-w-md border-slate-200 dark:border-slate-800 shadow-xl">
        <CardHeader className="space-y-4 text-center pb-2">
          <div className="flex justify-center mb-2">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-500" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900 dark:text-white">
            ¡Cuenta creada exitosamente!
          </CardTitle>
          <CardDescription className="text-slate-600 dark:text-slate-400 text-base">
            Hemos enviado un correo de confirmación a tu dirección de email.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-4 flex items-start gap-3 border border-slate-100 dark:border-slate-800">
            <MailOpen className="w-5 h-5 text-slate-500 mt-0.5" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Por favor revisa tu bandeja de entrada (y la carpeta de spam) y haz clic en el enlace para activar tu
              cuenta y acceder al panel.
            </p>
          </div>
          <Button asChild className="w-full bg-slate-900 hover:bg-slate-800 h-11 text-base">
            <Link href="/auth/login">Ir al inicio de sesión</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
