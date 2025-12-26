"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationIcon,
  getNotificationColor,
  type Notification,
} from "@/lib/notifications"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { Trash2, CheckCheck } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [filter, setFilter] = useState<"all" | "unread">("all")
  const router = useRouter()
  const supabase = createClient()

  const loadNotifications = async () => {
    const data = await getNotifications()
    setNotifications(data)
  }

  useEffect(() => {
    loadNotifications()

    // Suscribirse a cambios en tiempo real
    const channel = supabase
      .channel("notifications_page")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
        },
        () => {
          loadNotifications()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const handleMarkAllRead = async () => {
    await markAllAsRead()
    loadNotifications()
    toast.success("Todas las notificaciones marcadas como leídas")
  }

  const handleDelete = async (id: string) => {
    await deleteNotification(id)
    loadNotifications()
    toast.success("Notificación eliminada")
  }

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      await markAsRead(notification.id)
      loadNotifications()
    }

    if (notification.reference_type === "invoice" && notification.reference_id) {
      router.push(`/dashboard/sales/invoice/${notification.reference_id}`)
    } else if (notification.reference_type === "product" && notification.reference_id) {
      router.push(`/dashboard/inventory`)
    } else if (notification.reference_type === "purchase" && notification.reference_id) {
      router.push(`/dashboard/purchases/order/${notification.reference_id}`)
    }
  }

  const filteredNotifications = notifications.filter((n) => (filter === "all" ? true : !n.is_read))

  const unreadCount = notifications.filter((n) => !n.is_read).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notificaciones</h1>
          <p className="text-muted-foreground">Gestiona todas tus notificaciones del sistema</p>
        </div>
        <div className="flex gap-2">
          <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
            Todas ({notifications.length})
          </Button>
          <Button variant={filter === "unread" ? "default" : "outline"} onClick={() => setFilter("unread")}>
            No leídas ({unreadCount})
          </Button>
          {unreadCount > 0 && (
            <Button variant="outline" onClick={handleMarkAllRead}>
              <CheckCheck className="h-4 w-4 mr-2" />
              Marcar todo como leído
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
              <p className="text-lg">No tienes notificaciones</p>
            </CardContent>
          </Card>
        ) : (
          filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                !notification.is_read ? "border-l-4 border-l-blue-600" : ""
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl">{getNotificationIcon(notification.type)}</div>
                    <div>
                      <CardTitle className={`text-base ${getNotificationColor(notification.type)}`}>
                        {notification.title}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.created_at), {
                          addSuffix: true,
                          locale: es,
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {!notification.is_read && <Badge variant="secondary">Nueva</Badge>}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(notification.id)
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{notification.message}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
