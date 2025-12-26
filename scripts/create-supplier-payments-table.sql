-- Crear tabla para pagos a proveedores
CREATE TABLE IF NOT EXISTS supplier_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_number TEXT UNIQUE NOT NULL,
  purchase_order_id UUID REFERENCES purchase_orders(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id) NOT NULL,
  payment_date DATE NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cash', 'bank_transfer', 'check', 'credit_card', 'direct_deposit')),
  reference TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'cancelled')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_supplier_payments_purchase_order ON supplier_payments(purchase_order_id);
CREATE INDEX IF NOT EXISTS idx_supplier_payments_supplier ON supplier_payments(supplier_id);
CREATE INDEX IF NOT EXISTS idx_supplier_payments_date ON supplier_payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_supplier_payments_status ON supplier_payments(status);

-- Habilitar RLS
ALTER TABLE supplier_payments ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Authenticated users can view supplier payments"
  ON supplier_payments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert supplier payments"
  ON supplier_payments FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update supplier payments"
  ON supplier_payments FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete supplier payments"
  ON supplier_payments FOR DELETE
  TO authenticated
  USING (true);

-- Función para generar número de pago automáticamente
CREATE OR REPLACE FUNCTION generate_supplier_payment_number()
RETURNS TEXT AS $$
DECLARE
  next_number INTEGER;
  payment_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(payment_number FROM 5) AS INTEGER)), 0) + 1
  INTO next_number
  FROM supplier_payments
  WHERE payment_number ~ '^PAG-[0-9]+$';
  
  payment_number := 'PAG-' || LPAD(next_number::TEXT, 6, '0');
  RETURN payment_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at
CREATE OR REPLACE FUNCTION update_supplier_payments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_supplier_payments_updated_at
  BEFORE UPDATE ON supplier_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_supplier_payments_updated_at();

-- Trigger para actualizar paid_amount en purchase_orders
CREATE OR REPLACE FUNCTION update_purchase_order_paid_amount()
RETURNS TRIGGER AS $$
DECLARE
  total_paid NUMERIC;
BEGIN
  IF TG_OP = 'DELETE' THEN
    SELECT COALESCE(SUM(amount), 0)
    INTO total_paid
    FROM supplier_payments
    WHERE purchase_order_id = OLD.purchase_order_id
    AND status = 'completed'
    AND id != OLD.id;
    
    UPDATE purchase_orders
    SET paid_amount = total_paid,
        payment_status = CASE
          WHEN total_paid = 0 THEN 'pending'
          WHEN total_paid >= total_amount THEN 'paid'
          ELSE 'partial'
        END
    WHERE id = OLD.purchase_order_id;
    
    RETURN OLD;
  ELSE
    SELECT COALESCE(SUM(amount), 0)
    INTO total_paid
    FROM supplier_payments
    WHERE purchase_order_id = NEW.purchase_order_id
    AND status = 'completed';
    
    UPDATE purchase_orders
    SET paid_amount = total_paid,
        payment_status = CASE
          WHEN total_paid = 0 THEN 'pending'
          WHEN total_paid >= total_amount THEN 'paid'
          ELSE 'partial'
        END
    WHERE id = NEW.purchase_order_id;
    
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_purchase_order_paid_amount
  AFTER INSERT OR UPDATE OR DELETE ON supplier_payments
  FOR EACH ROW
  EXECUTE FUNCTION update_purchase_order_paid_amount();
