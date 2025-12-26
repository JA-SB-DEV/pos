"use client"

import { useState, useEffect, useCallback } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Search, Package, Users, ShoppingCart, ShoppingBag, UserCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { globalSearch, type SearchResult } from "@/lib/global-search"
import { useDebounce } from "@/hooks/use-debounce"

const typeIcons = {
  customer: Users,
  product: Package,
  sale: ShoppingCart,
  purchase: ShoppingBag,
  employee: UserCircle,
}

const typeLabels = {
  customer: "Clientes",
  product: "Productos",
  sale: "Ventas",
  purchase: "Compras",
  employee: "Empleados",
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  useEffect(() => {
    const searchItems = async () => {
      if (debouncedQuery.length < 2) {
        setResults([])
        setLoading(false)
        return
      }

      setLoading(true)
      try {
        console.log("[v0] Buscando:", debouncedQuery)
        const searchResults = await globalSearch(debouncedQuery)
        console.log("[v0] Resultados encontrados:", searchResults.length)
        setResults(searchResults)
      } catch (error) {
        console.error("[v0] Error en búsqueda:", error)
        setResults([])
      } finally {
        setLoading(false)
      }
    }

    searchItems()
  }, [debouncedQuery])

  const handleSelect = useCallback(
    (result: SearchResult) => {
      console.log("[v0] Seleccionado:", result)
      setOpen(false)
      setQuery("")
      setResults([])
      router.push(result.href)
    },
    [router],
  )

  const groupedResults = results.reduce(
    (acc, result) => {
      if (!acc[result.type]) {
        acc[result.type] = []
      }
      acc[result.type].push(result)
      return acc
    },
    {} as Record<string, SearchResult[]>,
  )

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground border rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
      >
        <Search className="h-4 w-4" />
        <span className="hidden md:inline">Buscar...</span>
        <kbd className="hidden md:inline pointer-events-none h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100">
          <span className="text-xs">⌘</span>K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Buscar clientes, productos, facturas..." value={query} onValueChange={setQuery} />
        <CommandList>
          {loading && <div className="py-6 text-center text-sm text-muted-foreground">Buscando...</div>}

          {!loading && query.length >= 2 && results.length === 0 && (
            <CommandEmpty>No se encontraron resultados para "{query}"</CommandEmpty>
          )}

          {!loading && query.length < 2 && query.length > 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Escribe al menos 2 caracteres para buscar
            </div>
          )}

          {!loading &&
            Object.entries(groupedResults).map(([type, items]) => {
              const Icon = typeIcons[type as keyof typeof typeIcons]
              const label = typeLabels[type as keyof typeof typeLabels]

              return (
                <CommandGroup key={type} heading={label}>
                  {items.map((result) => (
                    <CommandItem
                      key={`${result.type}-${result.id}`}
                      onSelect={() => handleSelect(result)}
                      className="cursor-pointer"
                    >
                      {Icon && <Icon className="mr-2 h-4 w-4 shrink-0" />}
                      <div className="flex flex-col overflow-hidden">
                        <span className="font-medium truncate">{result.title}</span>
                        {result.subtitle && (
                          <span className="text-xs text-muted-foreground truncate">{result.subtitle}</span>
                        )}
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )
            })}
        </CommandList>
      </CommandDialog>
    </>
  )
}
