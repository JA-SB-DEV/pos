"use server"

import { createClient } from "@/lib/supabase/server"

export interface SavedFilter {
  id: string
  name: string
  module: string
  filters: any
  is_default: boolean
}

export async function getSavedFilters(module: string): Promise<SavedFilter[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from("saved_filters")
    .select("*")
    .eq("user_id", user.id)
    .eq("module", module)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error loading saved filters:", error)
    return []
  }

  return data || []
}

export async function saveFilter(name: string, module: string, filters: any, isDefault = false) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Usuario no autenticado")

  // Si es predeterminado, desmarcar otros filtros predeterminados
  if (isDefault) {
    await supabase.from("saved_filters").update({ is_default: false }).eq("user_id", user.id).eq("module", module)
  }

  const { data, error } = await supabase
    .from("saved_filters")
    .insert({
      user_id: user.id,
      name,
      module,
      filters,
      is_default: isDefault,
    })
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteFilter(filterId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Usuario no autenticado")

  const { error } = await supabase.from("saved_filters").delete().eq("id", filterId).eq("user_id", user.id)

  if (error) throw error
}

export async function updateFilter(filterId: string, updates: Partial<SavedFilter>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) throw new Error("Usuario no autenticado")

  // Si se marca como predeterminado, desmarcar otros
  if (updates.is_default) {
    await supabase
      .from("saved_filters")
      .update({ is_default: false })
      .eq("user_id", user.id)
      .eq("module", updates.module || "")
  }

  const { data, error } = await supabase
    .from("saved_filters")
    .update(updates)
    .eq("id", filterId)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) throw error

  return data
}
