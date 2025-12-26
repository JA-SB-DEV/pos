-- Agregar campo supplier_id a la tabla products para asociar productos con proveedores
ALTER TABLE products
ADD COLUMN IF NOT EXISTS supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL;

-- Crear índice para mejorar el rendimiento de las consultas
CREATE INDEX IF NOT EXISTS idx_products_supplier_id ON products(supplier_id);

-- Comentario para documentar el cambio
COMMENT ON COLUMN products.supplier_id IS 'ID del proveedor que suministra este producto';
