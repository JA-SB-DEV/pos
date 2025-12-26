"use client"

import { useState, useCallback } from "react"
import { handleError } from "@/lib/error-handler"
import { toast } from "@/hooks/use-toast"

interface UseAsyncOptions {
  onSuccess?: (data: any) => void
  onError?: (error: any) => void
  successMessage?: string
  errorMessage?: string
}

export function useAsync<T = any>(options: UseAsyncOptions = {}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<T | null>(null)

  const execute = useCallback(
    async (asyncFunction: () => Promise<T>) => {
      try {
        setLoading(true)
        setError(null)
        const result = await asyncFunction()
        setData(result)

        if (options.successMessage) {
          toast({
            title: "Éxito",
            description: options.successMessage,
          })
        }

        options.onSuccess?.(result)
        return result
      } catch (err) {
        const errorInfo = handleError(err)
        setError(errorInfo.message)

        toast({
          title: "Error",
          description: options.errorMessage || errorInfo.message,
          variant: "destructive",
        })

        options.onError?.(err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [options],
  )

  const reset = useCallback(() => {
    setLoading(false)
    setError(null)
    setData(null)
  }, [])

  return {
    loading,
    error,
    data,
    execute,
    reset,
  }
}
