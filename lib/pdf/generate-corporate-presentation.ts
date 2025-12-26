import { jsPDF } from "jspdf"

export function generateCorporatePresentationPDF(): Buffer {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  })

  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 20

  // Página 1: Portada
  doc.setFillColor(15, 23, 42) // Deep Navy
  doc.rect(0, 0, pageWidth, pageHeight, "F")

  doc.setFontSize(40)
  doc.setTextColor(255, 255, 255)
  doc.text("KYROS", pageWidth / 2, 100, { align: "center" })

  doc.setFontSize(24)
  doc.setTextColor(148, 163, 184) // Slate
  doc.text("ERP & CRM", pageWidth / 2, 115, { align: "center" })

  doc.setFontSize(14)
  doc.setTextColor(203, 213, 225)
  doc.text("Sistema Integral de Gestión Empresarial", pageWidth / 2, 135, { align: "center" })

  // Página 2: Introducción
  doc.addPage()
  doc.setFillColor(255, 255, 255)
  doc.rect(0, 0, pageWidth, pageHeight, "F")

  doc.setFontSize(24)
  doc.setTextColor(15, 23, 42)
  doc.text("¿Qué es Kyros ERP?", margin, margin + 10)

  doc.setFontSize(12)
  doc.setTextColor(71, 85, 105)
  const introText = `Kyros ERP es una solución integral diseñada para optimizar todos los procesos de su empresa. Desde la gestión de inventarios hasta el control financiero, pasando por recursos humanos y relaciones con clientes.

Nuestra plataforma está construida con las últimas tecnologías y ofrece una experiencia de usuario moderna y eficiente.`

  const splitIntro = doc.splitTextToSize(introText, pageWidth - 2 * margin)
  doc.text(splitIntro, margin, margin + 25)

  // Módulos
  doc.setFontSize(18)
  doc.setTextColor(15, 23, 42)
  doc.text("Módulos Principales", margin, margin + 60)

  const modules = [
    "• Ventas e Invoicación",
    "• Inventario y Logística",
    "• CRM y Marketing",
    "• Recursos Humanos y Nómina",
    "• Finanzas y Contabilidad",
    "• Compras y Proveedores",
    "• Reportes y Analytics",
  ]

  doc.setFontSize(12)
  doc.setTextColor(71, 85, 105)
  modules.forEach((module, index) => {
    doc.text(module, margin + 5, margin + 75 + index * 8)
  })

  // Página 3: Beneficios
  doc.addPage()
  doc.setFontSize(24)
  doc.setTextColor(15, 23, 42)
  doc.text("Beneficios Clave", margin, margin + 10)

  const benefits = [
    {
      title: "Eficiencia Operativa",
      desc: "Automatice procesos repetitivos y reduzca errores manuales.",
    },
    {
      title: "Visibilidad en Tiempo Real",
      desc: "Acceda a datos actualizados instantáneamente desde cualquier lugar.",
    },
    {
      title: "Escalabilidad",
      desc: "Crezca sin límites con una plataforma que se adapta a sus necesidades.",
    },
    {
      title: "Seguridad Empresarial",
      desc: "Proteja su información con los más altos estándares de seguridad.",
    },
  ]

  let yPos = margin + 30
  doc.setFontSize(14)
  benefits.forEach((benefit) => {
    doc.setTextColor(15, 23, 42)
    doc.text(`✓ ${benefit.title}`, margin, yPos)

    doc.setFontSize(11)
    doc.setTextColor(100, 116, 139)
    const desc = doc.splitTextToSize(benefit.desc, pageWidth - 2 * margin - 10)
    doc.text(desc, margin + 5, yPos + 7)

    yPos += 25
    doc.setFontSize(14)
  })

  // Página 4: Especificaciones Técnicas
  doc.addPage()
  doc.setFontSize(24)
  doc.setTextColor(15, 23, 42)
  doc.text("Especificaciones Técnicas", margin, margin + 10)

  doc.setFontSize(12)
  doc.setTextColor(71, 85, 105)

  const specs = [
    "Arquitectura: Cloud-Native (SaaS)",
    "Framework: Next.js 16 con React 19",
    "Base de Datos: PostgreSQL con Supabase",
    "Autenticación: JWT + Row Level Security",
    "API: RESTful con validación TypeScript",
    "Hosting: Vercel Edge Network",
    "Backup: Automático diario",
    "Uptime SLA: 99.9%",
  ]

  yPos = margin + 30
  specs.forEach((spec) => {
    doc.text(`• ${spec}`, margin, yPos)
    yPos += 8
  })

  // Contacto
  doc.setFontSize(16)
  doc.setTextColor(15, 23, 42)
  doc.text("¿Listo para transformar su empresa?", margin, yPos + 20)

  doc.setFontSize(12)
  doc.setTextColor(59, 130, 246)
  doc.text("Contacto: info@kyroserp.com", margin, yPos + 35)
  doc.text("Web: www.kyroserp.com", margin, yPos + 43)

  // Footer en todas las páginas
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(148, 163, 184)
    doc.text(`© 2025 Kyros ERP & CRM - Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 10, {
      align: "center",
    })
  }

  return Buffer.from(doc.output("arraybuffer"))
}
