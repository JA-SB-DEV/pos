-- Mejoras al módulo de finanzas
-- 1. Centro de Costos
CREATE TABLE IF NOT EXISTS cost_centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  parent_id UUID REFERENCES cost_centers(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  budget_amount NUMERIC(15,2) DEFAULT 0,
  manager_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 2. Presupuestos
CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  budget_type TEXT NOT NULL, -- 'annual', 'quarterly', 'monthly', 'project'
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_amount NUMERIC(15,2) NOT NULL,
  status TEXT DEFAULT 'draft', -- 'draft', 'active', 'closed'
  cost_center_id UUID REFERENCES cost_centers(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS budget_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_id UUID NOT NULL REFERENCES budgets(id) ON DELETE CASCADE,
  account_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  category TEXT NOT NULL, -- expense category
  description TEXT,
  allocated_amount NUMERIC(15,2) NOT NULL,
  spent_amount NUMERIC(15,2) DEFAULT 0,
  remaining_amount NUMERIC(15,2) DEFAULT 0,
  percentage_used NUMERIC(5,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Conciliación Bancaria
CREATE TABLE IF NOT EXISTS bank_reconciliations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_number TEXT NOT NULL UNIQUE,
  bank_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  reconciliation_date DATE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  statement_balance NUMERIC(15,2) NOT NULL,
  book_balance NUMERIC(15,2) NOT NULL,
  adjusted_balance NUMERIC(15,2),
  difference NUMERIC(15,2) DEFAULT 0,
  status TEXT DEFAULT 'pending', -- 'pending', 'reconciled', 'closed'
  notes TEXT,
  reconciled_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bank_reconciliation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id UUID NOT NULL REFERENCES bank_reconciliations(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL, -- 'bank_statement', 'book_entry'
  transaction_date DATE NOT NULL,
  description TEXT NOT NULL,
  reference TEXT,
  debit NUMERIC(15,2) DEFAULT 0,
  credit NUMERIC(15,2) DEFAULT 0,
  is_matched BOOLEAN DEFAULT false,
  matched_with_id UUID REFERENCES bank_reconciliation_items(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Actualizar tablas existentes
-- Agregar centro de costos a expenses
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS cost_center_id UUID REFERENCES cost_centers(id) ON DELETE SET NULL;

-- Agregar centro de costos a journal_entry_lines
ALTER TABLE journal_entry_lines ADD COLUMN IF NOT EXISTS cost_center_id UUID REFERENCES cost_centers(id) ON DELETE SET NULL;

-- 5. Tabla de análisis financiero (ratios)
CREATE TABLE IF NOT EXISTS financial_ratios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  current_ratio NUMERIC(10,2),
  quick_ratio NUMERIC(10,2),
  debt_to_equity NUMERIC(10,2),
  return_on_assets NUMERIC(10,2),
  return_on_equity NUMERIC(10,2),
  profit_margin NUMERIC(10,2),
  gross_margin NUMERIC(10,2),
  calculated_at TIMESTAMPTZ DEFAULT now(),
  calculated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- 6. Tabla de importación de extractos bancarios
CREATE TABLE IF NOT EXISTS bank_statement_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  import_number TEXT NOT NULL UNIQUE,
  bank_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT,
  import_date TIMESTAMPTZ DEFAULT now(),
  statement_start_date DATE,
  statement_end_date DATE,
  total_transactions INTEGER DEFAULT 0,
  total_debits NUMERIC(15,2) DEFAULT 0,
  total_credits NUMERIC(15,2) DEFAULT 0,
  status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  error_message TEXT,
  imported_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  processed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS bank_statement_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  import_id UUID NOT NULL REFERENCES bank_statement_imports(id) ON DELETE CASCADE,
  transaction_date DATE NOT NULL,
  description TEXT NOT NULL,
  reference TEXT,
  debit NUMERIC(15,2) DEFAULT 0,
  credit NUMERIC(15,2) DEFAULT 0,
  balance NUMERIC(15,2),
  is_reconciled BOOLEAN DEFAULT false,
  journal_entry_id UUID REFERENCES journal_entries(id) ON DELETE SET NULL,
  category TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Habilitar RLS en todas las nuevas tablas
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_reconciliations ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_reconciliation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_ratios ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_statement_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_statement_transactions ENABLE ROW LEVEL SECURITY;

-- Fixed RLS policies to use WITH CHECK for INSERT operations
-- Políticas RLS para cost_centers
CREATE POLICY "Authenticated users can view cost centers"
  ON cost_centers FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert cost centers"
  ON cost_centers FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update cost centers"
  ON cost_centers FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete cost centers"
  ON cost_centers FOR DELETE
  USING (auth.role() = 'authenticated');

-- Políticas RLS para budgets
CREATE POLICY "Authenticated users can view budgets"
  ON budgets FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert budgets"
  ON budgets FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update budgets"
  ON budgets FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete budgets"
  ON budgets FOR DELETE
  USING (auth.role() = 'authenticated');

-- Políticas RLS para budget_lines
CREATE POLICY "Authenticated users can view budget lines"
  ON budget_lines FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert budget lines"
  ON budget_lines FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update budget lines"
  ON budget_lines FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete budget lines"
  ON budget_lines FOR DELETE
  USING (auth.role() = 'authenticated');

-- Políticas RLS para bank_reconciliations
CREATE POLICY "Authenticated users can view reconciliations"
  ON bank_reconciliations FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert reconciliations"
  ON bank_reconciliations FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update reconciliations"
  ON bank_reconciliations FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete reconciliations"
  ON bank_reconciliations FOR DELETE
  USING (auth.role() = 'authenticated');

-- Políticas RLS para bank_reconciliation_items
CREATE POLICY "Authenticated users can view reconciliation items"
  ON bank_reconciliation_items FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert reconciliation items"
  ON bank_reconciliation_items FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update reconciliation items"
  ON bank_reconciliation_items FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete reconciliation items"
  ON bank_reconciliation_items FOR DELETE
  USING (auth.role() = 'authenticated');

-- Políticas RLS para financial_ratios
CREATE POLICY "Authenticated users can view financial ratios"
  ON financial_ratios FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert financial ratios"
  ON financial_ratios FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Políticas RLS para bank_statement_imports
CREATE POLICY "Authenticated users can view bank imports"
  ON bank_statement_imports FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert bank imports"
  ON bank_statement_imports FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update bank imports"
  ON bank_statement_imports FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete bank imports"
  ON bank_statement_imports FOR DELETE
  USING (auth.role() = 'authenticated');

-- Políticas RLS para bank_statement_transactions
CREATE POLICY "Authenticated users can view bank transactions"
  ON bank_statement_transactions FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert bank transactions"
  ON bank_statement_transactions FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update bank transactions"
  ON bank_statement_transactions FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete bank transactions"
  ON bank_statement_transactions FOR DELETE
  USING (auth.role() = 'authenticated');

-- Crear algunos centros de costos por defecto
INSERT INTO cost_centers (code, name, description) VALUES
  ('ADM', 'Administración', 'Gastos administrativos generales'),
  ('VNT', 'Ventas', 'Gastos del departamento de ventas'),
  ('OPR', 'Operaciones', 'Gastos operativos'),
  ('MKT', 'Marketing', 'Gastos de marketing y publicidad'),
  ('TI', 'Tecnología', 'Gastos de tecnología e informática')
ON CONFLICT (code) DO NOTHING;
