-- Crear tabla de movimientos de inventario (kardex)
CREATE TABLE IF NOT EXISTS inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('purchase', 'sale', 'adjustment', 'return')),
  quantity INTEGER NOT NULL,
  previous_stock INTEGER NOT NULL,
  new_stock INTEGER NOT NULL,
  unit_cost NUMERIC(10, 2),
  reference_id UUID, -- ID de la venta, compra, etc.
  reference_type TEXT, -- 'sale', 'purchase', etc.
  notes TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejor performance
CREATE INDEX IF NOT EXISTS idx_inventory_movements_product ON inventory_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_type ON inventory_movements(movement_type);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_created ON inventory_movements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_reference ON inventory_movements(reference_id, reference_type);

-- Habilitar RLS
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para inventory_movements
CREATE POLICY "Authenticated users can view inventory movements" ON inventory_movements
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can insert inventory movements" ON inventory_movements
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Authenticated users can update inventory movements" ON inventory_movements
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Authenticated users can delete inventory movements" ON inventory_movements
  FOR DELETE TO authenticated USING (true);

-- Función para crear movimiento de inventario
CREATE OR REPLACE FUNCTION create_inventory_movement(
  p_product_id UUID,
  p_movement_type TEXT,
  p_quantity INTEGER,
  p_unit_cost NUMERIC DEFAULT NULL,
  p_reference_id UUID DEFAULT NULL,
  p_reference_type TEXT DEFAULT NULL,
  p_notes TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_previous_stock INTEGER;
  v_new_stock INTEGER;
  v_movement_id UUID;
BEGIN
  -- Obtener stock actual
  SELECT stock_quantity INTO v_previous_stock
  FROM products
  WHERE id = p_product_id;

  -- Calcular nuevo stock basado en el tipo de movimiento
  CASE p_movement_type
    WHEN 'purchase' THEN
      v_new_stock := v_previous_stock + p_quantity;
    WHEN 'sale' THEN
      v_new_stock := v_previous_stock - p_quantity;
    WHEN 'adjustment' THEN
      v_new_stock := v_previous_stock + p_quantity; -- puede ser positivo o negativo
    WHEN 'return' THEN
      v_new_stock := v_previous_stock + p_quantity;
    ELSE
      RAISE EXCEPTION 'Tipo de movimiento inválido: %', p_movement_type;
  END CASE;

  -- Actualizar stock del producto
  UPDATE products
  SET stock_quantity = v_new_stock,
      updated_at = NOW()
  WHERE id = p_product_id;

  -- Crear registro de movimiento
  INSERT INTO inventory_movements (
    product_id,
    movement_type,
    quantity,
    previous_stock,
    new_stock,
    unit_cost,
    reference_id,
    reference_type,
    notes,
    created_by
  ) VALUES (
    p_product_id,
    p_movement_type,
    p_quantity,
    v_previous_stock,
    v_new_stock,
    p_unit_cost,
    p_reference_id,
    p_reference_type,
    p_notes,
    p_user_id
  )
  RETURNING id INTO v_movement_id;

  RETURN v_movement_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION create_inventory_movement IS 'Crea un movimiento de inventario y actualiza el stock del producto';
