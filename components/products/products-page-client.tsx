"use client"

import { ProductsTable } from "@/components/products/products-table"
import { ModuleHelpButton } from "@/components/ui/module-help-button"
import { useTranslation } from "@/hooks/use-translation"

interface ProductsPageClientProps {
  products: any[]
  categories: any[]
  suppliers: any[]
}

export function ProductsPageClient({ products, categories, suppliers }: ProductsPageClientProps) {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t.products.title}</h1>
          <p className="text-muted-foreground">{t.products.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <ModuleHelpButton moduleKey="products" />
        </div>
      </div>

      <ProductsTable products={products} categories={categories} suppliers={suppliers} />
    </div>
  )
}
