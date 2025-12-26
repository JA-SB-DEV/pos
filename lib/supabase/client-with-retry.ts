import { createBrowserClient as createClient } from "@supabase/ssr"
import { queryWithRetry } from "@/lib/api-client"

/**
 * Enhanced Supabase client with automatic retry logic
 */
export function createBrowserClientWithRetry() {
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

  return {
    ...client,
    from: (table: string) => {
      const query = client.from(table)

      return {
        ...query,
        select: async (...args: any[]) => {
          return queryWithRetry(() => (query.select as any)(...args))
        },
        insert: async (...args: any[]) => {
          return queryWithRetry(() => (query.insert as any)(...args))
        },
        update: async (...args: any[]) => {
          return queryWithRetry(() => (query.update as any)(...args))
        },
        delete: async (...args: any[]) => {
          return queryWithRetry(() => (query.delete as any)(...args))
        },
      }
    },
  }
}
