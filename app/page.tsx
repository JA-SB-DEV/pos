import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import {
  BarChart3,
  Users,
  Package,
  DollarSign,
  TrendingUp,
  Shield,
  Zap,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <BarChart3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">Kyros ERP</span>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Iniciar Sesión</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/signup">Registrarse</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 md:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Sistema de Gestión Empresarial Completo
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl lg:text-7xl">
            Gestiona tu negocio de forma <span className="text-primary">inteligente</span>
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-muted-foreground text-balance md:text-xl">
            Kyros ERP es la plataforma completa para administrar ventas, inventario, finanzas, recursos humanos y más.
            Todo en un solo lugar, diseñado para empresas modernas.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild className="w-full sm:w-auto">
              <Link href="/auth/signup">
                Empezar Gratis
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="w-full sm:w-auto bg-transparent">
              <Link href="/auth/login">Ver Demo</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container py-16 md:py-24">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Todo lo que necesitas para crecer
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground text-balance">
            Herramientas poderosas diseñadas para empresas de todos los tamaños
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-xl border bg-card p-6 shadow-sm transition-all hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {feature.icon}
              </div>
              <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="border-y bg-muted/50 py-16 md:py-24">
        <div className="container">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-balance md:text-4xl">
              ¿Por qué elegir Kyros ERP?
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-muted-foreground text-balance">
              Ventajas que hacen la diferencia en tu negocio
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit, index) => (
              <div key={index} className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  {benefit.icon}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container py-16 md:py-24">
        <div className="grid gap-8 md:grid-cols-3">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="mb-2 text-4xl font-bold text-primary md:text-5xl">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t bg-muted/50 py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-balance md:text-4xl">
              Listo para transformar tu negocio
            </h2>
            <p className="mb-8 text-lg text-muted-foreground text-balance">
              Únete a las empresas que ya están optimizando sus operaciones con Kyros ERP
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/auth/signup">
                  Comenzar Ahora
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/login">Iniciar Sesión</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary">
                <BarChart3 className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">Kyros ERP</span>
            </div>
            <p className="text-center text-sm text-muted-foreground">
              © 2025 Kyros ERP. Sistema de Gestión Empresarial.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

const features = [
  {
    icon: <Users className="h-6 w-6" />,
    title: "Gestión de Clientes",
    description: "Administra tus clientes, cotizaciones, ventas y pagos desde un solo lugar.",
  },
  {
    icon: <Package className="h-6 w-6" />,
    title: "Control de Inventario",
    description: "Gestiona productos, categorías, stock y compras con alertas automáticas.",
  },
  {
    icon: <DollarSign className="h-6 w-6" />,
    title: "Finanzas Completas",
    description: "Cuentas bancarias, gastos, ingresos y flujo de caja en tiempo real.",
  },
  {
    icon: <TrendingUp className="h-6 w-6" />,
    title: "Reportes Avanzados",
    description: "Análisis detallados de ventas, gastos e inventario con gráficas interactivas.",
  },
  {
    icon: <Users className="h-6 w-6" />,
    title: "Recursos Humanos",
    description: "Gestiona empleados, nómina y asistencia de forma eficiente.",
  },
  {
    icon: <BarChart3 className="h-6 w-6" />,
    title: "Dashboard en Tiempo Real",
    description: "Métricas clave de tu negocio actualizadas en tiempo real.",
  },
]

const benefits = [
  {
    icon: <Zap className="h-8 w-8" />,
    title: "Rápido y Eficiente",
    description: "Interfaz moderna y optimizada para máxima productividad",
  },
  {
    icon: <Shield className="h-8 w-8" />,
    title: "Seguro",
    description: "Protección de datos con autenticación robusta",
  },
  {
    icon: <Clock className="h-8 w-8" />,
    title: "24/7 Disponible",
    description: "Accede desde cualquier dispositivo en cualquier momento",
  },
  {
    icon: <CheckCircle2 className="h-8 w-8" />,
    title: "Fácil de Usar",
    description: "Diseñado para que puedas empezar de inmediato",
  },
]

const stats = [
  {
    value: "85%",
    label: "Disponibilidad del sistema",
  },
  {
    value: "< 2s",
    label: "Tiempo de respuesta promedio",
  },
  {
    value: "100%",
    label: "Datos seguros y encriptados",
  },
]
