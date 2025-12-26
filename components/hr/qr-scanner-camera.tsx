"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Camera, X, Scan } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Html5Qrcode } from "html5-qrcode"

interface QRScannerCameraProps {
  onScan: (qrCode: string) => void
  isProcessing: boolean
}

export function QRScannerCamera({ onScan, isProcessing }: QRScannerCameraProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [scanner, setScanner] = useState<Html5Qrcode | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    return () => {
      if (scanner) {
        stopScanning()
      }
    }
  }, [scanner])

  async function startScanning() {
    try {
      setIsScanning(true)

      await new Promise((resolve) => setTimeout(resolve, 100))

      const element = document.getElementById("qr-reader")
      if (!element) {
        throw new Error("Elemento qr-reader no encontrado")
      }

      const html5QrCode = new Html5Qrcode("qr-reader")
      setScanner(html5QrCode)

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          onScan(decodedText)
          stopScanning()
        },
        (errorMessage) => {
          // Ignorar errores de escaneo continuo
        },
      )
    } catch (error) {
      console.error("Error starting scanner:", error)
      setIsScanning(false)
      toast({
        title: "Error",
        description: "No se pudo acceder a la cámara",
        variant: "destructive",
      })
    }
  }

  async function stopScanning() {
    if (scanner) {
      try {
        await scanner.stop()
        scanner.clear()
      } catch (error) {
        console.log("Scanner already stopped or not initialized")
      }
      setScanner(null)
    }
    setIsScanning(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scan className="h-5 w-5" />
          Escanear con Cámara
        </CardTitle>
        <CardDescription>Usa la cámara de tu dispositivo para escanear el código QR</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div id="qr-reader" className={`w-full rounded-lg overflow-hidden border ${isScanning ? "block" : "hidden"}`} />

        {!isScanning ? (
          <Button onClick={startScanning} disabled={isProcessing} className="w-full">
            <Camera className="h-4 w-4 mr-2" />
            Abrir Cámara
          </Button>
        ) : (
          <Button onClick={stopScanning} variant="destructive" className="w-full">
            <X className="h-4 w-4 mr-2" />
            Cerrar Cámara
          </Button>
        )}

        <div className="text-sm text-muted-foreground space-y-1">
          <p>• Apunta la cámara al código QR</p>
          <p>• Asegúrate de tener buena iluminación</p>
          <p>• Mantén el código dentro del recuadro</p>
        </div>
      </CardContent>
    </Card>
  )
}
