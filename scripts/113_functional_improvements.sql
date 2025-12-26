-- 1. Create Warehouse Transfers Tables
CREATE TABLE IF NOT EXISTS warehouse_transfers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_number TEXT NOT NULL,
  source_location_id UUID REFERENCES locations(id) NOT NULL,
  destination_location_id UUID REFERENCES locations(id) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'cancelled')),
  notes TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS warehouse_transfer_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transfer_id UUID REFERENCES warehouse_transfers(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE warehouse_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE warehouse_transfer_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Authenticated users can view transfers" ON warehouse_transfers
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert transfers" ON warehouse_transfers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update transfers" ON warehouse_transfers
  FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view transfer items" ON warehouse_transfer_items
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert transfer items" ON warehouse_transfer_items
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 2. Create Real Inventory Valuation View
CREATE OR REPLACE VIEW inventory_valuation AS
SELECT 
  p.id AS product_id,
  p.product_code,
  p.name AS product_name,
  c.name AS category_name,
  s.company_name AS supplier_name,
  p.stock_quantity,
  p.unit,
  p.purchase_price,
  p.sale_price,
  (p.stock_quantity * p.purchase_price) AS total_cost_value,
  (p.stock_quantity * p.sale_price) AS total_sale_value,
  ((p.stock_quantity * p.sale_price) - (p.stock_quantity * p.purchase_price)) AS potential_profit
FROM products p
LEFT JOIN product_categories c ON p.category_id = c.id
LEFT JOIN suppliers s ON p.supplier_id = s.id
WHERE p.status = 'active';

-- 3. Create function to process transfer
CREATE OR REPLACE FUNCTION process_warehouse_transfer(transfer_uuid UUID)
RETURNS VOID AS $$
DECLARE
  transfer_record RECORD;
  item_record RECORD;
BEGIN
  -- Get transfer details
  SELECT * INTO transfer_record FROM warehouse_transfers WHERE id = transfer_uuid;
  
  IF transfer_record.status != 'pending' THEN
    RAISE EXCEPTION 'Transfer is not pending';
  END IF;

  -- Update items loop
  FOR item_record IN SELECT * FROM warehouse_transfer_items WHERE transfer_id = transfer_uuid LOOP
    -- Decrease from source (Logic placeholder: In a real multi-warehouse system, stock would be per location. 
    -- Assuming products table has a location field or stock is global but logically moved. 
    -- For this implementation, we will log the movement in inventory_movements).
    
    -- Log Source Movement (Out)
    INSERT INTO inventory_movements (
      product_id, 
      movement_type, 
      quantity, 
      reference_type, 
      reference_id, 
      notes, 
      created_by,
      previous_stock,
      new_stock
    )
    VALUES (
      item_record.product_id,
      'transfer_out',
      -item_record.quantity,
      'warehouse_transfer',
      transfer_uuid,
      'Transfer to ' || transfer_record.destination_location_id,
      transfer_record.created_by,
      (SELECT stock_quantity FROM products WHERE id = item_record.product_id),
      (SELECT stock_quantity FROM products WHERE id = item_record.product_id) - item_record.quantity
    );

    -- Log Destination Movement (In)
    INSERT INTO inventory_movements (
      product_id, 
      movement_type, 
      quantity, 
      reference_type, 
      reference_id, 
      notes, 
      created_by,
      previous_stock,
      new_stock
    )
    VALUES (
      item_record.product_id,
      'transfer_in',
      item_record.quantity,
      'warehouse_transfer',
      transfer_uuid,
      'Transfer from ' || transfer_record.source_location_id,
      transfer_record.created_by,
      (SELECT stock_quantity FROM products WHERE id = item_record.product_id) - item_record.quantity,
      (SELECT stock_quantity FROM products WHERE id = item_record.product_id) -- Net stock change is 0 globally if locations share stock table, but logically moved.
    );
    
    -- NOTE: If your system tracks stock PER LOCATION (e.g. product_stock table), you would update that here.
    -- Since the current schema seems to have stock on the `products` table (global or single location), 
    -- transfers might be purely logical or requiring a `product_stock` table refactor.
    -- For now, we log the movement but don't change global stock count since it moved internaly.
  END LOOP;

  -- Update transfer status
  UPDATE warehouse_transfers 
  SET status = 'completed', completed_at = NOW() 
  WHERE id = transfer_uuid;
END;
$$ LANGUAGE plpgsql;
