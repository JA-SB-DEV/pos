-- Reescribiendo para usar tablas reales del schema: expenses, sales_invoices, payments, etc.
-- Reportes financieros mejorados

-- Vista de Estado de Resultados (Profit & Loss)
CREATE OR REPLACE VIEW financial_profit_loss AS
WITH monthly_income AS (
  SELECT
    DATE_TRUNC('month', invoice_date) as period,
    SUM(total_amount) as total_income
  FROM sales_invoices
  WHERE status != 'cancelled'
  GROUP BY DATE_TRUNC('month', invoice_date)
),
monthly_expenses AS (
  SELECT
    DATE_TRUNC('month', payment_date) as period,
    SUM(amount) as total_expenses
  FROM expenses
  WHERE status != 'cancelled'
  GROUP BY DATE_TRUNC('month', payment_date)
)
SELECT
  COALESCE(i.period, e.period) as period,
  COALESCE(i.total_income, 0) as total_income,
  COALESCE(e.total_expenses, 0) as total_expenses,
  COALESCE(i.total_income, 0) - COALESCE(e.total_expenses, 0) as net_profit,
  CASE 
    WHEN COALESCE(i.total_income, 0) > 0 
    THEN ((COALESCE(i.total_income, 0) - COALESCE(e.total_expenses, 0)) / i.total_income) * 100
    ELSE 0 
  END as profit_margin
FROM monthly_income i
FULL OUTER JOIN monthly_expenses e ON i.period = e.period
ORDER BY period DESC;

-- Vista de Flujo de Caja
CREATE OR REPLACE VIEW cash_flow_statement AS
WITH monthly_data AS (
  -- Ingresos de ventas
  SELECT
    DATE_TRUNC('month', payment_date) as period,
    SUM(amount) as cash_change,
    'income' as transaction_type
  FROM payments
  GROUP BY DATE_TRUNC('month', payment_date)
  
  UNION ALL
  
  -- Egresos (gastos)
  SELECT
    DATE_TRUNC('month', payment_date) as period,
    -SUM(amount) as cash_change,
    'expense' as transaction_type
  FROM expenses
  WHERE status != 'cancelled'
  GROUP BY DATE_TRUNC('month', payment_date)
  
  UNION ALL
  
  -- Pagos a proveedores
  SELECT
    DATE_TRUNC('month', payment_date) as period,
    -SUM(amount) as cash_change,
    'supplier_payment' as transaction_type
  FROM supplier_payments
  WHERE status != 'cancelled'
  GROUP BY DATE_TRUNC('month', payment_date)
)
SELECT
  period,
  SUM(CASE WHEN cash_change > 0 THEN cash_change ELSE 0 END) as cash_inflow,
  SUM(CASE WHEN cash_change < 0 THEN ABS(cash_change) ELSE 0 END) as cash_outflow,
  SUM(cash_change) as net_cash_flow,
  SUM(SUM(cash_change)) OVER (ORDER BY period) as cumulative_balance
FROM monthly_data
GROUP BY period
ORDER BY period DESC;

-- Función para obtener balance general simplificado
CREATE OR REPLACE FUNCTION get_balance_sheet(at_date date DEFAULT CURRENT_DATE)
RETURNS TABLE (
  category text,
  subcategory text,
  amount numeric
) AS $$
BEGIN
  RETURN QUERY
  -- Activos: Cuentas por Cobrar
  SELECT 
    'Activos'::text as category,
    'Cuentas por Cobrar'::text as subcategory,
    COALESCE(SUM(total_amount - COALESCE(paid_amount, 0)), 0) as amount
  FROM sales_invoices
  WHERE status IN ('approved', 'sent', 'partial') 
    AND invoice_date <= at_date
  
  UNION ALL
  
  -- Activos: Inventario
  SELECT 
    'Activos'::text,
    'Inventario'::text,
    COALESCE(SUM(stock_quantity * purchase_price), 0)
  FROM products
  WHERE status = 'active'
  
  UNION ALL
  
  -- Pasivos: Cuentas por Pagar
  SELECT 
    'Pasivos'::text,
    'Cuentas por Pagar'::text,
    COALESCE(SUM(total_amount - COALESCE(paid_amount, 0)), 0)
  FROM purchase_orders
  WHERE status IN ('approved', 'received') 
    AND order_date <= at_date
  
  UNION ALL
  
  -- Pasivos: Créditos otorgados
  SELECT 
    'Pasivos'::text,
    'Créditos a Clientes'::text,
    COALESCE(SUM(remaining_amount), 0)
  FROM credit_agreements
  WHERE status = 'active';
END;
$$ LANGUAGE plpgsql;

-- Vista de métricas financieras clave
CREATE OR REPLACE VIEW financial_kpis AS
SELECT
  -- Ventas del mes actual
  (SELECT COALESCE(SUM(total_amount), 0) 
   FROM sales_invoices 
   WHERE DATE_TRUNC('month', invoice_date) = DATE_TRUNC('month', CURRENT_DATE)
   AND status != 'cancelled') as current_month_sales,
  
  -- Gastos del mes actual
  (SELECT COALESCE(SUM(amount), 0) 
   FROM expenses 
   WHERE DATE_TRUNC('month', payment_date) = DATE_TRUNC('month', CURRENT_DATE)
   AND status != 'cancelled') as current_month_expenses,
  
  -- Cuentas por cobrar totales
  (SELECT COALESCE(SUM(total_amount - COALESCE(paid_amount, 0)), 0)
   FROM sales_invoices 
   WHERE status IN ('approved', 'sent', 'partial')) as accounts_receivable,
  
  -- Cuentas por pagar totales
  (SELECT COALESCE(SUM(total_amount - COALESCE(paid_amount, 0)), 0)
   FROM purchase_orders 
   WHERE status IN ('approved', 'received')) as accounts_payable,
  
  -- Valor del inventario
  (SELECT COALESCE(SUM(stock_quantity * purchase_price), 0)
   FROM products 
   WHERE status = 'active') as inventory_value;
