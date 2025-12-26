"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "@/lib/theme-provider"
import { Moon, Sun, Monitor } from "lucide-react"

export function ThemeSettings() {
  const { theme, setTheme } = useTheme()

  const themes = [
    {
      value: "light",
      label: "Claro",
      description: "Tema claro para usar durante el día",
      icon: Sun,
    },
    {
      value: "dark",
      label: "Oscuro",
      description: "Tema oscuro para usar durante la noche",
      icon: Moon,
    },
    {
      value: "system",
      label: "Sistema",
      description: "Usar la preferencia del sistema operativo",
      icon: Monitor,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Apariencia</CardTitle>
        <CardDescription>Personaliza el tema visual del sistema</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-sm font-medium mb-4">Selecciona un tema</h3>
          <div className="space-y-3">
            {themes.map((themeOption) => {
              const Icon = themeOption.icon
              return (
                <div
                  key={themeOption.value}
                  className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => setTheme(themeOption.value as any)}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{themeOption.label}</div>
                      <div className="text-sm text-muted-foreground">{themeOption.description}</div>
                    </div>
                  </div>
                  <Switch
                    checked={theme === themeOption.value}
                    onCheckedChange={() => setTheme(themeOption.value as any)}
                  />
                </div>
              )
            })}
          </div>
        </div>

        <div className="border-t pt-6">
          <h3 className="text-sm font-medium mb-2">Vista Previa del Tema Actual</h3>
          <div className="grid grid-cols-3 gap-2">
            <div className="h-20 rounded-md bg-background border flex items-center justify-center text-sm font-medium">
              Fondo
            </div>
            <div className="h-20 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
              Primario
            </div>
            <div className="h-20 rounded-md bg-secondary text-secondary-foreground flex items-center justify-center text-sm font-medium">
              Secundario
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <div>
            <div className="font-medium">Tema Actual</div>
            <div className="text-sm text-muted-foreground">
              {theme === "light" ? "Claro" : theme === "dark" ? "Oscuro" : "Sistema"}
            </div>
          </div>
          <div className="h-8 w-8 rounded-full bg-primary" />
        </div>
      </CardContent>
    </Card>
  )
}
