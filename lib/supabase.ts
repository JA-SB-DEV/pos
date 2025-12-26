import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr"

// Singleton pattern to avoid creating multiple clients
let browserClient: ReturnType<typeof createSupabaseBrowserClient> | null = null

export function createBrowserClient() {
  if (browserClient) {
    return browserClient
  }

  browserClient = createSupabaseBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  return browserClient
}

export function createServerClient() {
  // For server-side usage, import from @supabase/ssr directly
  // This is a placeholder that should be used with cookies in server components
  return createSupabaseBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)
}
