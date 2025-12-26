import { toast } from "sonner"

export interface ExportColumn {
  key: string
  header: string
  formatter?: (value: any) => string
}

export function exportToCSV<T extends Record<string, any>>(data: T[], columns: ExportColumn[], filename: string) {
  if (data.length === 0) {
    toast.error("No hay datos para exportar")
    return
  }

  try {
    // Create header row
    const headers = columns.map((col) => `"${col.header}"`).join(",")

    // Create data rows
    const rows = data.map((item) => {
      return columns
        .map((col) => {
          const value = item[col.key]
          const formattedValue = col.formatter ? col.formatter(value) : value
          // Escape quotes and wrap in quotes
          const escaped = String(formattedValue ?? "").replace(/"/g, '""')
          return `"${escaped}"`
        })
        .join(",")
    })

    // Combine with BOM for Excel compatibility
    const BOM = "\uFEFF"
    const csvContent = BOM + headers + "\n" + rows.join("\n")

    // Create and trigger download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast.success(`Archivo ${filename}.csv descargado`)
  } catch (error) {
    console.error("Export error:", error)
    toast.error("Error al exportar los datos")
  }
}

export function exportToExcel<T extends Record<string, any>>(data: T[], columns: ExportColumn[], filename: string) {
  // For now, use CSV which Excel can open
  // In the future, could use xlsx library for native Excel format
  exportToCSV(data, columns, filename)
}

export function formatCurrency(value: number | null | undefined): string {
  if (value == null) return "$0"
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return ""
  return new Date(date).toLocaleDateString("es-CO", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null) return "0%"
  return `${value.toFixed(2)}%`
}
