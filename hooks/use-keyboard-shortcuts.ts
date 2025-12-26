"use client"

import { useEffect } from "react"
import { useRouter } from 'next/navigation'
import { toast } from "sonner"

export function useKeyboardShortcuts() {
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Solo activar si se presiona Ctrl/Cmd + tecla
      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0
      const modifier = isMac ? event.metaKey : event.ctrlKey

      if (!modifier) return

      // Evitar conflictos con atajos del navegador
      if (event.shiftKey || event.altKey) return

      let handled = false

      switch (event.key.toLowerCase()) {
        case "k":
          // Ctrl/Cmd + K = Abrir búsqueda global
          event.preventDefault()
          document.querySelector<HTMLInputElement>('[role="combobox"]')?.focus()
          handled = true
          break

        case "h":
          // Ctrl/Cmd + H = Ir al dashboard
          event.preventDefault()
          router.push("/dashboard")
          toast.info("Navegando al Dashboard")
          handled = true
          break

        case "c":
          // Ctrl/Cmd + C ya está tomado por copiar, usamos otro
          break

        case "p":
          // Ctrl/Cmd + P = Ir a productos
          event.preventDefault()
          router.push("/dashboard/products")
          toast.info("Navegando a Productos")
          handled = true
          break

        case "i":
          // Ctrl/Cmd + I = Ir a inventario
          event.preventDefault()
          router.push("/dashboard/inventory")
          toast.info("Navegando a Inventario")
          handled = true
          break

        case "s":
          // Ctrl/Cmd + S ya está tomado por guardar
          break

        case "n":
          // Ctrl/Cmd + N = Nueva factura
          event.preventDefault()
          router.push("/dashboard/sales/new")
          toast.info("Creando nueva factura")
          handled = true
          break

        case "q":
          // Ctrl/Cmd + Q = Nueva cotización
          event.preventDefault()
          router.push("/dashboard/quotes/new")
          toast.info("Creando nueva cotización")
          handled = true
          break

        case "r":
          // Ctrl/Cmd + R = Ir a reportes
          event.preventDefault()
          router.push("/dashboard/reports")
          toast.info("Navegando a Reportes")
          handled = true
          break

        case "?":
          // Ctrl/Cmd + ? = Mostrar atajos
          event.preventDefault()
          toast.info("Atajos disponibles", {
            description: "Ctrl+K: Búsqueda | Ctrl+H: Inicio | Ctrl+P: Productos | Ctrl+N: Nueva Factura",
            duration: 5000,
          })
          handled = true
          break
      }

      if (handled) {
        console.log("[v0] Atajo de teclado ejecutado:", event.key)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [router])
}
