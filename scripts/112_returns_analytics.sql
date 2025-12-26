-- Cambiando return_items por credit_note_items y returns por credit_notes según schema real
-- Analytics para módulo de devoluciones (usando credit_notes)

-- Vista de productos más devueltos
CREATE OR REPLACE VIEW returns_by_product AS
SELECT
  p.id as product_id,
  p.name as product_name,
  p.product_code,
  COUNT(cni.id) as return_count,
  SUM(cni.quantity) as total_quantity_returned,
  SUM(cni.subtotal) as total_value_returned,
  AVG(cni.quantity) as avg_quantity_per_return
FROM credit_note_items cni
JOIN products p ON cni.product_id = p.id
JOIN credit_notes cn ON cni.credit_note_id = cn.id
WHERE cn.status != 'cancelled'
GROUP BY p.id, p.name, p.product_code
ORDER BY return_count DESC;

-- Vista de razones de devolución
CREATE OR REPLACE VIEW returns_by_reason AS
SELECT
  reason,
  COUNT(*) as count,
  SUM(total_amount) as total_value,
  ROUND((COUNT(*)::numeric / NULLIF((SELECT COUNT(*) FROM credit_notes WHERE status != 'cancelled'), 0)::numeric * 100), 2) as percentage
FROM credit_notes
WHERE status != 'cancelled' AND reason IS NOT NULL
GROUP BY reason
ORDER BY count DESC;

-- Vista de tendencias mensuales
CREATE OR REPLACE VIEW returns_monthly_trends AS
SELECT
  DATE_TRUNC('month', credit_note_date) as period,
  COUNT(*) as total_returns,
  SUM(total_amount) as total_value,
  AVG(total_amount) as avg_return_value,
  COUNT(DISTINCT customer_id) as unique_customers
FROM credit_notes
WHERE status != 'cancelled'
GROUP BY DATE_TRUNC('month', credit_note_date)
ORDER BY period DESC;

-- Función para obtener métricas de devoluciones
CREATE OR REPLACE FUNCTION get_returns_metrics(
  start_date date DEFAULT (CURRENT_DATE - INTERVAL '30 days'),
  end_date date DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  total_returns bigint,
  total_value numeric,
  return_rate numeric,
  avg_return_value numeric,
  top_reason text
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::bigint as total_returns,
    COALESCE(SUM(cn.total_amount), 0) as total_value,
    ROUND((COUNT(*)::numeric / NULLIF((SELECT COUNT(*) FROM sales_invoices WHERE invoice_date BETWEEN start_date AND end_date), 0)::numeric * 100), 2) as return_rate,
    COALESCE(AVG(cn.total_amount), 0) as avg_return_value,
    (SELECT reason FROM credit_notes WHERE credit_note_date BETWEEN start_date AND end_date AND status != 'cancelled' GROUP BY reason ORDER BY COUNT(*) DESC LIMIT 1) as top_reason
  FROM credit_notes cn
  WHERE cn.credit_note_date BETWEEN start_date AND end_date
    AND cn.status != 'cancelled';
END;
$$ LANGUAGE plpgsql;
