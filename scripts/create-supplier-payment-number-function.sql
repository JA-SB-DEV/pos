-- Función para generar números de pago a proveedores
CREATE OR REPLACE FUNCTION generate_supplier_payment_number()
RETURNS TEXT AS $$
DECLARE
  next_number INTEGER;
  payment_number TEXT;
BEGIN
  -- Obtener el siguiente número
  SELECT COALESCE(MAX(CAST(SUBSTRING(payment_number FROM 5) AS INTEGER)), 0) + 1
  INTO next_number
  FROM supplier_payments
  WHERE payment_number LIKE 'PAY-%';
  
  -- Generar el número con formato PAY-000001
  payment_number := 'PAY-' || LPAD(next_number::TEXT, 6, '0');
  
  RETURN payment_number;
END;
$$ LANGUAGE plpgsql;
