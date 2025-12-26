"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Keyboard } from 'lucide-react'

const shortcuts = [
  { key: "Ctrl/Cmd + K", description: "Abrir búsqueda global" },
  { key: "Ctrl/Cmd + H", description: "Ir al Dashboard" },
  { key: "Ctrl/Cmd + P", description: "Ir a Productos" },
  { key: "Ctrl/Cmd + I", description: "Ir a Inventario" },
  { key: "Ctrl/Cmd + N", description: "Crear nueva factura" },
  { key: "Ctrl/Cmd + Q", description: "Crear nueva cotización" },
  { key: "Ctrl/Cmd + R", description: "Ir a Reportes" },
  { key: "Ctrl/Cmd + ?", description: "Mostrar ayuda de atajos" },
]

export function KeyboardShortcutsHelp() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Atajos de teclado">
          <Keyboard className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Atajos de Teclado</DialogTitle>
          <DialogDescription>
            Usa estos atajos para navegar más rápido por el sistema
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {shortcuts.map((shortcut, index) => (
            <div
              key={index}
              className="flex items-center justify-between py-2 border-b last:border-0"
            >
              <span className="text-sm">{shortcut.description}</span>
              <kbd className="px-2 py-1 text-xs font-semibold bg-muted rounded border">
                {shortcut.key}
              </kbd>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
