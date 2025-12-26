import type React from "react"
import { Header } from "@/components/layout/header"
import { CurrencyProvider } from "@/lib/contexts/currency-context"
import { LanguageProvider } from "@/lib/contexts/language-context"
import { KeyboardShortcutsProvider } from "@/components/providers/keyboard-shortcuts-provider"
import { FloatingChatWidget } from "@/components/chatbot/floating-chat-widget"
import { MobileNavigation } from "@/components/layout/mobile-navigation"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <LanguageProvider>
      <CurrencyProvider>
        <KeyboardShortcutsProvider>
          <div className="flex flex-col min-h-screen bg-background">
            {/* Header with horizontal navigation */}
            <div className="sticky top-0 z-40 w-full glass border-b px-4 lg:px-6">
              <Header />
            </div>

            {/* Main content area */}
            <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
              <div className="mx-auto max-w-7xl page-enter">{children}</div>
            </main>

            {/* Mobile navigation */}
            <MobileNavigation />

            <FloatingChatWidget />
          </div>
        </KeyboardShortcutsProvider>
      </CurrencyProvider>
    </LanguageProvider>
  )
}
