import { createClient } from "@/lib/supabase/client"

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: "invoice_due" | "low_stock" | "payment_reminder" | "info" | "warning" | "success"
  reference_type?: string
  reference_id?: string
  is_read: boolean
  created_at: string
  read_at?: string
}

export async function getNotifications(): Promise<Notification[]> {
  const supabase = createClient()

  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return []

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userData.user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  if (error) {
    console.error("Error fetching notifications:", error)
    return []
  }

  return data || []
}

export async function getUnreadCount(): Promise<number> {
  const supabase = createClient()

  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return 0

  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userData.user.id)
    .eq("is_read", false)

  if (error) {
    console.error("Error fetching unread count:", error)
    return 0
  }

  return count || 0
}

export async function markAsRead(notificationId: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", notificationId)

  if (error) {
    console.error("Error marking notification as read:", error)
  }
}

export async function markAllAsRead(): Promise<void> {
  const supabase = createClient()

  const { data: userData } = await supabase.auth.getUser()
  if (!userData.user) return

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("user_id", userData.user.id)
    .eq("is_read", false)

  if (error) {
    console.error("Error marking all as read:", error)
  }
}

export async function deleteNotification(notificationId: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase.from("notifications").delete().eq("id", notificationId)

  if (error) {
    console.error("Error deleting notification:", error)
  }
}

export function getNotificationIcon(type: Notification["type"]): string {
  const icons = {
    invoice_due: "📅",
    low_stock: "📦",
    payment_reminder: "💳",
    info: "ℹ️",
    warning: "⚠️",
    success: "✅",
  }
  return icons[type] || "ℹ️"
}

export function getNotificationColor(type: Notification["type"]): string {
  const colors = {
    invoice_due: "text-blue-600",
    low_stock: "text-orange-600",
    payment_reminder: "text-purple-600",
    info: "text-blue-600",
    warning: "text-yellow-600",
    success: "text-green-600",
  }
  return colors[type] || "text-gray-600"
}
