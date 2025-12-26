-- Mejoras al módulo de inventario

-- Tabla de ajustes de inventario
CREATE TABLE IF NOT EXISTS inventory_adjustments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) NOT NULL,
  quantity_change integer NOT NULL,
  adjustment_type text NOT NULL CHECK (adjustment_type IN ('increase', 'decrease', 'correction')),
  reason text NOT NULL,
  notes text,
  adjusted_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabla de tomas físicas de inventario
CREATE TABLE IF NOT EXISTS inventory_counts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  count_date date NOT NULL,
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'cancelled')),
  notes text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS inventory_count_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  count_id uuid REFERENCES inventory_counts(id) NOT NULL,
  product_id uuid REFERENCES products(id) NOT NULL,
  system_quantity integer NOT NULL,
  counted_quantity integer,
  variance integer GENERATED ALWAYS AS (counted_quantity - system_quantity) STORED,
  notes text,
  counted_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Función para actualizar stock de producto
CREATE OR REPLACE FUNCTION update_product_stock(
  p_product_id uuid,
  p_quantity_change integer
)
RETURNS void AS $$
BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity + p_quantity_change,
      updated_at = now()
  WHERE id = p_product_id;
END;
$$ LANGUAGE plpgsql;

-- Índices
CREATE INDEX IF NOT EXISTS idx_inventory_adjustments_product ON inventory_adjustments(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_count_items_count ON inventory_count_items(count_id);
CREATE INDEX IF NOT EXISTS idx_inventory_count_items_product ON inventory_count_items(product_id);

-- RLS Policies
ALTER TABLE inventory_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_counts ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_count_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view inventory adjustments" ON inventory_adjustments FOR SELECT USING (true);
CREATE POLICY "Users can create inventory adjustments" ON inventory_adjustments FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view inventory counts" ON inventory_counts FOR SELECT USING (true);
CREATE POLICY "Users can create inventory counts" ON inventory_counts FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update inventory counts" ON inventory_counts FOR UPDATE USING (true);

CREATE POLICY "Users can view count items" ON inventory_count_items FOR SELECT USING (true);
CREATE POLICY "Users can create count items" ON inventory_count_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update count items" ON inventory_count_items FOR UPDATE USING (true);
