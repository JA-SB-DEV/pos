type RetryOptions = {
  maxRetries?: number
  retryDelay?: number
  onRetry?: (attempt: number, error: Error) => void
}

const defaultRetryOptions: Required<RetryOptions> = {
  maxRetries: 3,
  retryDelay: 1000,
  onRetry: (attempt, error) => {
    console.warn(`[v0] API call failed, retrying (${attempt}/3):`, error.message)
  },
}

/**
 * Retry-enabled fetch wrapper
 * Automatically retries failed requests with exponential backoff
 */
export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retryOptions?: RetryOptions,
): Promise<Response> {
  const opts = { ...defaultRetryOptions, ...retryOptions }
  let lastError: Error

  for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
    try {
      const response = await fetch(url, options)

      // Retry on 5xx server errors or 429 rate limit
      if (response.status >= 500 || response.status === 429) {
        throw new Error(`Server error: ${response.status}`)
      }

      return response
    } catch (error) {
      lastError = error as Error

      // Don't retry on last attempt
      if (attempt === opts.maxRetries) {
        break
      }

      // Call retry callback
      opts.onRetry(attempt, lastError)

      // Exponential backoff: 1s, 2s, 4s
      const delay = opts.retryDelay * Math.pow(2, attempt - 1)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }

  throw lastError!
}

/**
 * Supabase query wrapper with retry logic
 */
export async function queryWithRetry<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  retryOptions?: RetryOptions,
): Promise<{ data: T | null; error: any }> {
  const opts = { ...defaultRetryOptions, ...retryOptions }
  let lastError: any

  for (let attempt = 1; attempt <= opts.maxRetries; attempt++) {
    try {
      const result = await queryFn()

      // Retry on specific error codes
      if (result.error) {
        const shouldRetry =
          result.error.code === "PGRST301" || // Connection timeout
          result.error.code === "PGRST504" || // Gateway timeout
          result.error.message?.includes("timeout") ||
          result.error.message?.includes("network")

        if (!shouldRetry || attempt === opts.maxRetries) {
          return result
        }

        throw new Error(result.error.message)
      }

      return result
    } catch (error) {
      lastError = error

      // Don't retry on last attempt
      if (attempt === opts.maxRetries) {
        break
      }

      opts.onRetry(attempt, error as Error)

      const delay = opts.retryDelay * Math.pow(2, attempt - 1)
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }

  return { data: null, error: lastError }
}

/**
 * Circuit breaker pattern for API calls
 * Prevents cascading failures by stopping requests after too many failures
 */
class CircuitBreaker {
  private failures = 0
  private lastFailureTime = 0
  private state: "closed" | "open" | "half-open" = "closed"
  private readonly threshold = 5
  private readonly timeout = 60000 // 1 minute

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "open") {
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = "half-open"
      } else {
        throw new Error("Circuit breaker is open - too many failures")
      }
    }

    try {
      const result = await fn()
      this.onSuccess()
      return result
    } catch (error) {
      this.onFailure()
      throw error
    }
  }

  private onSuccess() {
    this.failures = 0
    this.state = "closed"
  }

  private onFailure() {
    this.failures++
    this.lastFailureTime = Date.now()

    if (this.failures >= this.threshold) {
      this.state = "open"
      console.error("[v0] Circuit breaker opened - too many failures")
    }
  }
}

export const apiCircuitBreaker = new CircuitBreaker()
