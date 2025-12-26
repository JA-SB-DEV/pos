"use client"

import { useLanguage } from "@/lib/contexts/language-context"

export function useTranslation() {
  const { t, locale, setLocale, availableLocales } = useLanguage()

  // Helper function to get nested translation values
  const getTranslation = (key: string, fallback?: string): string => {
    const keys = key.split(".")
    let value: any = t

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k]
      } else {
        return fallback || key
      }
    }

    return typeof value === "string" ? value : fallback || key
  }

  return {
    t,
    locale,
    setLocale,
    availableLocales,
    // Shorthand helper
    _: getTranslation,
  }
}
