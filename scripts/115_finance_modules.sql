-- Script para crear tablas de Presupuestos y Centros de Costos
-- Ejecutar este script para habilitar los módulos de finanzas faltantes

-- 1. Centros de Costos
CREATE TABLE IF NOT EXISTS cost_centers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  budget_amount NUMERIC(15, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  manager_id UUID REFERENCES profiles(id),
  parent_id UUID REFERENCES cost_centers(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Presupuestos
CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_number TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  budget_type TEXT NOT NULL CHECK (budget_type IN ('annual', 'quarterly', 'monthly', 'project')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('draft', 'active', 'closed', 'archived')) DEFAULT 'draft',
  description TEXT,
  cost_center_id UUID REFERENCES cost_centers(id),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar RLS
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

-- 4. Políticas RLS
-- Cost Centers
CREATE POLICY "Usuarios autenticados pueden ver centros de costos" ON cost_centers
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Usuarios autenticados pueden crear centros de costos" ON cost_centers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Usuarios autenticados pueden actualizar centros de costos" ON cost_centers
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Budgets
CREATE POLICY "Usuarios autenticados pueden ver presupuestos" ON budgets
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Usuarios autenticados pueden crear presupuestos" ON budgets
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Usuarios autenticados pueden actualizar presupuestos" ON budgets
  FOR UPDATE USING (auth.role() = 'authenticated');

-- 5. Insertar datos de ejemplo (opcional)
INSERT INTO cost_centers (code, name, description, budget_amount) VALUES
('CC-001', 'Administración General', 'Gastos administrativos generales', 50000000),
('CC-002', 'Ventas y Marketing', 'Departamento comercial', 30000000),
('CC-003', 'Operaciones', 'Operativa diaria y logística', 45000000)
ON CONFLICT (code) DO NOTHING;
