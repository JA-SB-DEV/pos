import { type NextRequest, NextResponse } from "next/server"
import { Resend } from "resend"
import { createServerClient } from "@/lib/supabase/server"

const resendApiKey = process.env.RESEND_API_KEY
const resend = resendApiKey ? new Resend(resendApiKey) : null
const fromEmail = process.env.RESEND_FROM_EMAIL || "Kyros ERP <onboarding@resend.dev>"

export async function POST(request: NextRequest) {
  try {
    if (!resend) {
      return NextResponse.json({ error: "Servicio de email no configurado (Falta RESEND_API_KEY)" }, { status: 503 })
    }

    const { name, subject, body, recipients } = await request.json()

    if (!recipients || recipients.length === 0) {
      return NextResponse.json({ error: "No hay destinatarios" }, { status: 400 })
    }

    const supabase = await createServerClient()
    const user = (await supabase.auth.getUser()).data.user

    // 1. Create Campaign Record
    const { data: campaign, error: campaignError } = await supabase
      .from("crm_campaigns")
      .insert({
        name,
        subject,
        body_content: body,
        campaign_type: "email",
        status: "sending",
        created_by: user?.id,
        target_audience: { type: "selected_list", count: recipients.length },
      })
      .select()
      .single()

    if (campaignError) throw campaignError

    // 2. Send Emails (Batching logic is ideal, but for now we map promises with rate limit caution)
    // Resend allows batch sending but let's keep it simple for now or use loop
    // Note: Free Resend plan has limits.

    let sentCount = 0
    const errors = []

    // Sending in parallel (be careful with limits)
    const emailPromises = recipients.map(async (recipient: any) => {
      try {
        const { error } = await resend!.emails.send({
          from: fromEmail,
          to: recipient.email,
          subject: subject,
          html: body, // In a real app, wrap this in a nice template
        })

        if (error) throw error

        // Log participant
        await supabase.from("crm_campaign_participants").insert({
          campaign_id: campaign.id,
          customer_id: recipient.id,
          status: "sent",
          sent_at: new Date().toISOString(),
        })

        sentCount++
      } catch (err: any) {
        console.error(`Failed to send to ${recipient.email}:`, err)
        errors.push({ email: recipient.email, error: err.message })
      }
    })

    await Promise.all(emailPromises)

    // 3. Update Campaign Status
    await supabase
      .from("crm_campaigns")
      .update({
        status: "completed",
        sent_count: sentCount,
      })
      .eq("id", campaign.id)

    return NextResponse.json({
      success: true,
      sent: sentCount,
      total: recipients.length,
      errors,
    })
  } catch (error: any) {
    console.error("Error in campaign send route:", error)
    return NextResponse.json({ error: error.message || "Error interno del servidor" }, { status: 500 })
  }
}
