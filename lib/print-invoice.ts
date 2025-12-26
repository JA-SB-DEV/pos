"use client"

const html2pdfPromise = import("html2pdf.js")

export interface PrintOptions {
  format: "carta" | "a4" | "thermal"
  filename?: string
}

function forceWhiteBackground(element: HTMLElement) {
  // Force white background on root
  element.style.setProperty("background-color", "#ffffff", "important")
  element.style.setProperty("color", "#000000", "important")

  // Get all elements
  const allElements = element.querySelectorAll("*")

  allElements.forEach((el) => {
    if (el instanceof HTMLElement) {
      const tagName = el.tagName.toLowerCase()
      const computedStyle = window.getComputedStyle(el)

      // Force backgrounds to white/light
      const bgColor = computedStyle.backgroundColor
      if (bgColor && bgColor !== "rgba(0, 0, 0, 0)" && bgColor !== "transparent") {
        // Check if it's a dark background
        const rgb = bgColor.match(/\d+/g)
        if (rgb && rgb.length >= 3) {
          const r = Number.parseInt(rgb[0])
          const g = Number.parseInt(rgb[1])
          const b = Number.parseInt(rgb[2])
          const brightness = (r * 299 + g * 587 + b * 114) / 1000

          // If dark background, make it white
          if (brightness < 128) {
            el.style.setProperty("background-color", "#ffffff", "important")
          }
        }
      } else {
        // Transparent backgrounds become white
        el.style.setProperty("background-color", "#ffffff", "important")
      }

      // Force text to be dark
      const textColor = computedStyle.color
      if (textColor) {
        const rgb = textColor.match(/\d+/g)
        if (rgb && rgb.length >= 3) {
          const r = Number.parseInt(rgb[0])
          const g = Number.parseInt(rgb[1])
          const b = Number.parseInt(rgb[2])
          const brightness = (r * 299 + g * 587 + b * 114) / 1000

          // If light text (for dark mode), make it dark
          if (brightness > 200) {
            el.style.setProperty("color", "#1a1a1a", "important")
          }
        }
      }

      // Handle specific elements
      if (tagName === "table" || tagName === "thead" || tagName === "tbody" || tagName === "tr") {
        el.style.setProperty("background-color", "#ffffff", "important")
      }

      if (tagName === "th") {
        el.style.setProperty("background-color", "#f8fafc", "important")
        el.style.setProperty("color", "#1e293b", "important")
        el.style.setProperty("border-color", "#e2e8f0", "important")
      }

      if (tagName === "td") {
        el.style.setProperty("background-color", "#ffffff", "important")
        el.style.setProperty("color", "#334155", "important")
        el.style.setProperty("border-color", "#e2e8f0", "important")
      }

      // Handle borders
      el.style.setProperty("border-color", "#e2e8f0", "important")

      // Handle status badges - keep their colors but ensure visibility
      if (el.classList.contains("bg-green-100")) {
        el.style.setProperty("background-color", "#dcfce7", "important")
        el.style.setProperty("color", "#166534", "important")
      }
      if (el.classList.contains("bg-yellow-100")) {
        el.style.setProperty("background-color", "#fef9c3", "important")
        el.style.setProperty("color", "#854d0e", "important")
      }
      if (el.classList.contains("bg-red-100")) {
        el.style.setProperty("background-color", "#fee2e2", "important")
        el.style.setProperty("color", "#991b1b", "important")
      }
      if (el.classList.contains("bg-gray-100")) {
        el.style.setProperty("background-color", "#f3f4f6", "important")
        el.style.setProperty("color", "#374151", "important")
      }

      // Handle separators
      if (el.getAttribute("role") === "separator" || el.classList.contains("separator")) {
        el.style.setProperty("background-color", "#e2e8f0", "important")
      }
    }
  })
}

function createPDFWrapper(element: HTMLElement): HTMLElement {
  const wrapper = document.createElement("div")
  wrapper.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    width: 800px;
    background-color: #ffffff !important;
    padding: 0;
    margin: 0;
    z-index: -1;
  `

  // Clone the content
  const clone = element.cloneNode(true) as HTMLElement

  // Remove print:hidden elements
  const hiddenElements = clone.querySelectorAll(".print\\:hidden, [class*='print:hidden']")
  hiddenElements.forEach((el) => el.remove())

  // Apply white background styling
  clone.style.setProperty("background-color", "#ffffff", "important")
  clone.style.setProperty("padding", "32px", "important")
  clone.style.setProperty("margin", "0", "important")
  clone.style.setProperty("width", "100%", "important")
  clone.style.setProperty("box-sizing", "border-box", "important")

  wrapper.appendChild(clone)

  return wrapper
}

export async function printInvoiceToPDF(elementId: string, options: PrintOptions) {
  const element = document.getElementById(elementId)
  if (!element) {
    console.error("[v0] Element not found:", elementId)
    throw new Error("Elemento no encontrado para generar PDF")
  }

  const { format, filename = "factura.pdf" } = options

  try {
    console.log("[v0] Generating PDF with format:", format)

    // Create wrapper with clone
    const wrapper = createPDFWrapper(element)
    document.body.appendChild(wrapper)

    // Wait for DOM to update
    await new Promise((resolve) => setTimeout(resolve, 150))

    // Force white background on all elements
    forceWhiteBackground(wrapper)

    // Wait again after style changes
    await new Promise((resolve) => setTimeout(resolve, 100))

    // PDF configuration
    const pageWidth = format === "thermal" ? 80 : format === "a4" ? 210 : 215.9
    const pageHeight = format === "thermal" ? 297 : format === "a4" ? 297 : 279.4

    const opt: any = {
      margin: format === "thermal" ? [5, 5, 5, 5] : [15, 15, 15, 15],
      filename,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        letterRendering: true,
        backgroundColor: "#ffffff",
        windowWidth: format === "thermal" ? 300 : 800,
        removeContainer: false,
        // Force white background in canvas
        onclone: (clonedDoc: Document) => {
          const clonedWrapper = clonedDoc.body.querySelector("div")
          if (clonedWrapper) {
            clonedWrapper.style.backgroundColor = "#ffffff"
            forceWhiteBackground(clonedWrapper as HTMLElement)
          }
        },
      },
      jsPDF: {
        unit: "mm",
        format: format === "thermal" ? [80, 297] : format === "a4" ? "a4" : "letter",
        orientation: "portrait",
        compress: true,
      },
      pagebreak: { mode: ["avoid-all", "css", "legacy"] },
    }

    const html2pdfModule = await html2pdfPromise
    const html2pdf = html2pdfModule.default

    await html2pdf().set(opt).from(wrapper).save()

    // Clean up
    document.body.removeChild(wrapper)

    console.log("[v0] PDF generated successfully")
  } catch (error) {
    console.error("[v0] Error generating PDF:", error)
    throw new Error("Error al generar el PDF. Por favor, intente de nuevo.")
  }
}

export function printInvoice() {
  window.print()
}
