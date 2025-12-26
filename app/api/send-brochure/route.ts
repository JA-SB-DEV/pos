import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Email inválido" }, { status: 400 })
    }

    const { data, error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "Kyros ERP <onboarding@resend.dev>",
      to: email,
      subject: "Presentación Corporativa Kyros ERP & CRM",
      html: `
        <!DOCTYPE html>
        <html lang="es">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Kyros ERP - Presentación Corporativa</title>
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #334155; margin: 0; padding: 0; background-color: #f1f5f9;">
            <div style="max-width: 640px; margin: 0 auto; background-color: #ffffff;">
              
              <!-- Header con Branding -->
              <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 48px 40px; text-align: center;">
                <div style="display: inline-block; width: 64px; height: 64px; background: rgba(255,255,255,0.1); border-radius: 16px; margin-bottom: 16px; line-height: 64px;">
                  <span style="font-size: 28px; color: white; font-weight: bold;">K</span>
                </div>
                <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">KYROS ERP</h1>
                <p style="color: #94a3b8; margin: 8px 0 0 0; font-size: 16px; font-weight: 500;">Sistema Integral de Gestión Empresarial</p>
              </div>

              <!-- Contenido Principal -->
              <div style="padding: 48px 40px;">
                <h2 style="color: #0f172a; margin: 0 0 24px 0; font-size: 24px; font-weight: 600;">Bienvenido a Kyros ERP</h2>
                
                <p style="color: #475569; margin: 0 0 24px 0; font-size: 16px;">
                  Gracias por su interés en nuestra solución empresarial. Kyros ERP es una plataforma integral diseñada para optimizar todos los procesos de su empresa, desde la gestión de inventarios hasta el control financiero completo.
                </p>
                
                <!-- Módulos Grid -->
                <div style="background: #f8fafc; border-radius: 12px; padding: 24px; margin: 32px 0;">
                  <h3 style="color: #0f172a; margin: 0 0 20px 0; font-size: 18px; font-weight: 600;">Módulos Incluidos</h3>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td width="50%" style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Ventas e Invoicación</span>
                      </td>
                      <td width="50%" style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Inventario y Logística</span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">CRM Avanzado</span>
                      </td>
                      <td style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Recursos Humanos</span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Finanzas y Contabilidad</span>
                      </td>
                      <td style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Reportes Analíticos</span>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Compras y Proveedores</span>
                      </td>
                      <td style="padding: 8px 0;">
                        <span style="color: #10b981; font-weight: bold;">✓</span>
                        <span style="color: #334155; margin-left: 8px;">Control de Asistencia</span>
                      </td>
                    </tr>
                  </table>
                </div>

                <!-- Beneficios -->
                <h3 style="color: #0f172a; margin: 32px 0 20px 0; font-size: 18px; font-weight: 600;">¿Por qué elegir Kyros?</h3>
                
                <div style="border-left: 3px solid #3b82f6; padding-left: 16px; margin-bottom: 16px;">
                  <strong style="color: #0f172a;">Eficiencia Operativa</strong>
                  <p style="color: #64748b; margin: 4px 0 0 0; font-size: 14px;">Automatice procesos y reduzca errores manuales hasta un 80%.</p>
                </div>
                
                <div style="border-left: 3px solid #10b981; padding-left: 16px; margin-bottom: 16px;">
                  <strong style="color: #0f172a;">Datos en Tiempo Real</strong>
                  <p style="color: #64748b; margin: 4px 0 0 0; font-size: 14px;">Dashboards interactivos con métricas actualizadas al instante.</p>
                </div>
                
                <div style="border-left: 3px solid #8b5cf6; padding-left: 16px; margin-bottom: 16px;">
                  <strong style="color: #0f172a;">100% Cloud</strong>
                  <p style="color: #64748b; margin: 4px 0 0 0; font-size: 14px;">Acceda desde cualquier dispositivo, sin instalaciones.</p>
                </div>
                
                <div style="border-left: 3px solid #f59e0b; padding-left: 16px; margin-bottom: 32px;">
                  <strong style="color: #0f172a;">Seguridad Empresarial</strong>
                  <p style="color: #64748b; margin: 4px 0 0 0; font-size: 14px;">Encriptación de datos y backups automáticos diarios.</p>
                </div>

                <!-- Especificaciones Técnicas -->
                <div style="background: #0f172a; border-radius: 12px; padding: 24px; margin: 32px 0; color: white;">
                  <h3 style="margin: 0 0 16px 0; font-size: 16px; font-weight: 600; color: #94a3b8;">ESPECIFICACIONES TÉCNICAS</h3>
                  <table cellpadding="0" cellspacing="0" border="0" width="100%">
                    <tr>
                      <td style="padding: 6px 0; color: #e2e8f0; font-size: 14px;">• Arquitectura Cloud-Native (SaaS)</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #e2e8f0; font-size: 14px;">• Next.js 16 + React 19</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #e2e8f0; font-size: 14px;">• PostgreSQL + Supabase</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #e2e8f0; font-size: 14px;">• Vercel Edge Network</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; color: #e2e8f0; font-size: 14px;">• SLA 99.9% Uptime</td>
                    </tr>
                  </table>
                </div>

                <!-- CTA -->
                <div style="text-align: center; margin: 40px 0;">
                  <p style="color: #475569; margin: 0 0 20px 0; font-size: 16px;">¿Listo para transformar su empresa?</p>
                  <a href="https://kyroserp.com/demo" style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: #ffffff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                    Solicitar Demo Gratuita
                  </a>
                </div>
              </div>

              <!-- Footer -->
              <div style="background: #f8fafc; padding: 32px 40px; text-align: center; border-top: 1px solid #e2e8f0;">
                <p style="margin: 0 0 8px 0; font-size: 14px; color: #64748b;">
                  <strong style="color: #0f172a;">Kyros ERP & CRM</strong>
                </p>
                <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                  © 2025 Todos los derechos reservados
                </p>
                <div style="margin-top: 16px;">
                  <a href="https://kyroserp.com" style="color: #3b82f6; text-decoration: none; margin: 0 12px; font-size: 13px;">Sitio Web</a>
                  <a href="mailto:info@kyroserp.com" style="color: #3b82f6; text-decoration: none; margin: 0 12px; font-size: 13px;">Contacto</a>
                  <a href="https://kyroserp.com/privacy" style="color: #3b82f6; text-decoration: none; margin: 0 12px; font-size: 13px;">Privacidad</a>
                </div>
              </div>
            </div>
          </body>
        </html>
      `,
    })

    if (error) {
      console.error("[v0] Error sending brochure:", error)
      return NextResponse.json({ error: "Error al enviar el correo" }, { status: 500 })
    }

    console.log("[v0] Brochure sent successfully to:", email)
    return NextResponse.json({ success: true, data })
  } catch (error: any) {
    console.error("[v0] Error in send-brochure route:", error)
    return NextResponse.json({ error: error.message || "Error interno del servidor" }, { status: 500 })
  }
}
