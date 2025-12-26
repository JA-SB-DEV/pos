"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Info, CheckCircle, Lightbulb } from 'lucide-react'
import { moduleHelpContent, type ModuleHelpContent } from "@/lib/module-help-content"

interface ModuleHelpButtonProps {
  moduleKey: string
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
}

export function ModuleHelpButton({ 
  moduleKey, 
  variant = "outline",
  size = "default" 
}: ModuleHelpButtonProps) {
  const [open, setOpen] = useState(false)
  const content = moduleHelpContent[moduleKey]

  if (!content) {
    return null
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <Info className="h-4 w-4" />
        <span className="hidden sm:inline">Ayuda</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="text-2xl flex items-center gap-2">
              <Info className="h-6 w-6 text-primary" />
              {content.title}
            </DialogTitle>
            <DialogDescription className="text-base">
              {content.description}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="h-[60vh] pr-4">
            <div className="space-y-6">
              {content.sections.map((section, index) => (
                <div key={index} className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-primary" />
                    {section.title}
                  </h3>
                  <p className="text-muted-foreground">{section.content}</p>
                  
                  {section.steps && (
                    <ul className="space-y-2 ml-7">
                      {section.steps.map((step, stepIndex) => (
                        <li key={stepIndex} className="text-sm flex gap-2">
                          <span className="text-primary font-semibold mt-0.5">•</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}

              {content.tips && content.tips.length > 0 && (
                <div className="mt-6 p-4 bg-muted rounded-lg space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-500" />
                    Consejos y Buenas Prácticas
                  </h3>
                  <ul className="space-y-2 ml-7">
                    {content.tips.map((tip, tipIndex) => (
                      <li key={tipIndex} className="text-sm flex gap-2">
                        <span className="text-yellow-500 font-semibold mt-0.5">💡</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  )
}
