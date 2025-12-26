"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/client"
import { CategoryDialog } from "@/components/products/category-dialog"
import { CategoriesTable } from "@/components/products/categories-table"
import Link from "next/link"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<any>(null)
  const supabase = createClient()

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase.from("product_categories").select("*").order("name")

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error("Error loading categories:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const handleEdit = (category: any) => {
    setSelectedCategory(category)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedCategory(null)
    loadCategories()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/products">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Categorías de Productos</h1>
            <p className="text-muted-foreground">Organiza tus productos por categorías</p>
          </div>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Categoría
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Categorías</CardTitle>
          <CardDescription>Todas las categorías de productos</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoriesTable categories={categories} loading={loading} onEdit={handleEdit} onRefresh={loadCategories} />
        </CardContent>
      </Card>

      <CategoryDialog open={dialogOpen} onClose={handleCloseDialog} category={selectedCategory} />
    </div>
  )
}
