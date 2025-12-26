"use client"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { LogOut, User, Moon, Sun, Settings } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { NotificationsCenter } from "./notifications-center"
import { GlobalSearch } from "./global-search"
import { CurrencySelector } from "@/components/currency/currency-selector"
import { useTheme } from "@/lib/theme-provider"
import { KeyboardShortcutsHelp } from "./keyboard-shortcuts-help"
import { LanguageSwitcher } from "@/components/ui/language-switcher"
import { TopNavigation } from "./top-navigation"
import { useLanguage } from "@/lib/contexts/language-context"
import Link from "next/link"

export function Header() {
  const router = useRouter()
  const supabase = createClient()
  const { theme, setTheme } = useTheme()
  const { t } = useLanguage()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success(t.auth.logout)
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <header className="flex h-16 items-center justify-between gap-4">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" className="flex items-center gap-3 flex-shrink-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-bold text-lg">K</span>
          </div>
          <div className="hidden md:flex flex-col">
            <span className="font-bold text-base tracking-tight">Kyros</span>
            <span className="text-[10px] text-muted-foreground -mt-0.5">Enterprise ERP</span>
          </div>
        </Link>

        <div className="hidden lg:block">
          <TopNavigation />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <GlobalSearch />

        <CurrencySelector />

        <LanguageSwitcher />

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="text-muted-foreground hover:text-foreground"
        >
          {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </Button>

        <KeyboardShortcutsHelp />

        <NotificationsCenter />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full ml-2">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm font-medium">
                  U
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 glass-card">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">Usuario</p>
                <p className="text-xs text-muted-foreground">admin@kyros.com</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
              <User className="mr-2 h-4 w-4" />
              {t.settings.profile}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/dashboard/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              {t.settings.preferences}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              {t.auth.logout}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
