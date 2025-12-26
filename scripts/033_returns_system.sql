-- Sistema completo de devoluciones con notas de crédito
-- Fecha: 2025

-- Agregar campos adicionales a credit_notes si no existen
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'credit_notes' AND column_name = 'refund_method'
  ) THEN
    ALTER TABLE credit_notes ADD COLUMN refund_method TEXT;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'credit_notes' AND column_name = 'refund_status'
  ) THEN
    ALTER TABLE credit_notes ADD COLUMN refund_status TEXT DEFAULT 'pending';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'credit_notes' AND column_name = 'refund_date'
  ) THEN
    ALTER TABLE credit_notes ADD COLUMN refund_date DATE;
  END IF;
END $$;

-- Agregar constraint para refund_status
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'credit_notes_refund_status_check'
  ) THEN
    ALTER TABLE credit_notes 
    ADD CONSTRAINT credit_notes_refund_status_check 
    CHECK (refund_status IN ('pending', 'completed', 'rejected'));
  END IF;
END $$;

-- Función para actualizar inventario automáticamente cuando se crea una devolución
CREATE OR REPLACE FUNCTION update_inventory_on_return()
RETURNS TRIGGER AS $$
DECLARE
  v_product_id UUID;
  v_quantity INTEGER;
  v_return_to_inventory BOOLEAN;
  v_current_stock INTEGER;
BEGIN
  -- Obtener información del item de la nota de crédito
  SELECT product_id, quantity, return_to_inventory
  INTO v_product_id, v_quantity, v_return_to_inventory
  FROM credit_note_items
  WHERE id = NEW.id;
  
  -- Si se debe devolver al inventario
  IF v_return_to_inventory = TRUE AND v_product_id IS NOT NULL THEN
    -- Actualizar el stock del producto
    UPDATE products 
    SET stock_quantity = stock_quantity + v_quantity,
        updated_at = NOW()
    WHERE id = v_product_id;
    
    -- Obtener el nuevo stock
    SELECT stock_quantity INTO v_current_stock
    FROM products WHERE id = v_product_id;
    
    -- Registrar el movimiento de inventario
    INSERT INTO inventory_movements (
      id,
      product_id,
      movement_type,
      quantity,
      reference_type,
      reference_id,
      previous_stock,
      new_stock,
      notes,
      created_by,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      v_product_id,
      'return',
      v_quantity,
      'credit_note',
      (SELECT credit_note_id FROM credit_note_items WHERE id = NEW.id),
      v_current_stock - v_quantity,
      v_current_stock,
      'Devolución automática por nota de crédito',
      (SELECT created_by FROM credit_notes WHERE id = (SELECT credit_note_id FROM credit_note_items WHERE id = NEW.id)),
      NOW(),
      NOW()
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger para actualizar inventario
DROP TRIGGER IF EXISTS trigger_update_inventory_on_return ON credit_note_items;
CREATE TRIGGER trigger_update_inventory_on_return
  AFTER INSERT ON credit_note_items
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_on_return();

-- Función para actualizar el estado de pago de la factura cuando se aplica una nota de crédito
CREATE OR REPLACE FUNCTION update_invoice_on_credit_note()
RETURNS TRIGGER AS $$
DECLARE
  v_invoice_id UUID;
  v_total_credit_notes NUMERIC;
  v_invoice_total NUMERIC;
  v_invoice_paid NUMERIC;
BEGIN
  -- Solo procesar cuando el estado cambia a 'applied'
  IF NEW.status = 'applied' AND (OLD.status IS NULL OR OLD.status != 'applied') THEN
    v_invoice_id := NEW.invoice_id;
    
    -- Calcular el total de notas de crédito aplicadas
    SELECT COALESCE(SUM(total_amount), 0) 
    INTO v_total_credit_notes
    FROM credit_notes
    WHERE invoice_id = v_invoice_id AND status = 'applied';
    
    -- Obtener el total y lo pagado de la factura
    SELECT total_amount, COALESCE(paid_amount, 0)
    INTO v_invoice_total, v_invoice_paid
    FROM sales_invoices
    WHERE id = v_invoice_id;
    
    -- Actualizar el monto pagado de la factura
    UPDATE sales_invoices
    SET paid_amount = v_invoice_paid + NEW.total_amount,
        payment_status = CASE 
          WHEN (v_invoice_paid + NEW.total_amount) >= v_invoice_total THEN 'paid'
          WHEN (v_invoice_paid + NEW.total_amount) > 0 THEN 'partial'
          ELSE 'pending'
        END,
        updated_at = NOW()
    WHERE id = v_invoice_id;
    
    -- Actualizar la fecha de aplicación
    UPDATE credit_notes
    SET applied_date = NOW(),
        applied_to_invoice = TRUE
    WHERE id = NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Crear trigger para actualizar factura
DROP TRIGGER IF EXISTS trigger_update_invoice_on_credit_note ON credit_notes;
CREATE TRIGGER trigger_update_invoice_on_credit_note
  AFTER UPDATE ON credit_notes
  FOR EACH ROW
  EXECUTE FUNCTION update_invoice_on_credit_note();

-- Actualizar el constraint de reason si no existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'credit_notes_reason_check'
  ) THEN
    ALTER TABLE credit_notes 
    ADD CONSTRAINT credit_notes_reason_check 
    CHECK (reason IN ('defective', 'wrong_item', 'damaged', 'not_as_described', 'customer_request', 'other'));
  END IF;
END $$;
