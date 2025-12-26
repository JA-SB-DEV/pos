-- =====================================================
-- SISTEMA DE NÓMINA COMPLETO - NORMATIVA COLOMBIANA
-- =====================================================

-- Tabla de niveles de riesgo ARL
CREATE TABLE IF NOT EXISTS arl_risk_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class TEXT NOT NULL CHECK (class IN ('I', 'II', 'III', 'IV', 'V')),
  description TEXT,
  min_rate NUMERIC(5, 4) NOT NULL,
  max_rate NUMERIC(5, 4) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Datos iniciales de riesgo ARL según normativa colombiana 2024
INSERT INTO arl_risk_levels (class, description, min_rate, max_rate) VALUES
('I', 'Riesgo Mínimo', 0.00522, 0.00522),
('II', 'Riesgo Bajo', 0.01044, 0.01044),
('III', 'Riesgo Medio', 0.02436, 0.02436),
('IV', 'Riesgo Alto', 0.04350, 0.04350),
('V', 'Riesgo Máximo', 0.06960, 0.06960);

-- Ampliar tabla de empleados con información completa
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS contract_type TEXT CHECK (contract_type IN ('fixed_term', 'indefinite', 'labor_services', 'apprenticeship', 'integral')),
ADD COLUMN IF NOT EXISTS salary_type TEXT CHECK (salary_type IN ('fixed', 'variable', 'integral')) DEFAULT 'fixed',
ADD COLUMN IF NOT EXISTS work_schedule TEXT,
ADD COLUMN IF NOT EXISTS arl_risk_level_id UUID REFERENCES arl_risk_levels(id),
ADD COLUMN IF NOT EXISTS eps_name TEXT,
ADD COLUMN IF NOT EXISTS afp_name TEXT,
ADD COLUMN IF NOT EXISTS compensation_fund TEXT,
ADD COLUMN IF NOT EXISTS severance_fund TEXT,
ADD COLUMN IF NOT EXISTS transport_allowance BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS contract_start_date DATE,
ADD COLUMN IF NOT EXISTS contract_end_date DATE;

-- Crear tabla de períodos primero, antes de novedades
CREATE TABLE IF NOT EXISTS payroll_periods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_name TEXT NOT NULL,
  period_type TEXT NOT NULL CHECK (period_type IN ('biweekly', 'monthly')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  payment_date DATE NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'calculating', 'approved', 'paid', 'closed')),
  total_employees INTEGER DEFAULT 0,
  total_gross NUMERIC(15, 2) DEFAULT 0,
  total_deductions NUMERIC(15, 2) DEFAULT 0,
  total_net NUMERIC(15, 2) DEFAULT 0,
  total_employer_contributions NUMERIC(15, 2) DEFAULT 0,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(start_date, end_date)
);

-- Ahora sí crear tabla de novedades que referencia a payroll_periods
CREATE TABLE IF NOT EXISTS payroll_novelties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  payroll_period_id UUID REFERENCES payroll_periods(id),
  novelty_type TEXT NOT NULL CHECK (novelty_type IN (
    'extra_hours_day',
    'extra_hours_night', 
    'extra_hours_sunday',
    'extra_hours_holiday',
    'night_surcharge',
    'sunday_surcharge',
    'holiday_surcharge',
    'sick_leave',
    'work_accident',
    'maternity_leave',
    'paternity_leave',
    'paid_leave',
    'unpaid_leave',
    'absence',
    'commission',
    'salary_bonus',
    'non_salary_bonus',
    'salary_viatic',
    'non_salary_viatic',
    'vacation'
  )),
  quantity NUMERIC(10, 2) NOT NULL,
  unit_value NUMERIC(15, 2),
  total_value NUMERIC(15, 2) NOT NULL,
  is_salary_component BOOLEAN DEFAULT true,
  start_date DATE,
  end_date DATE,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'processed')),
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Redefinir tabla de payroll con estructura completa
DROP TABLE IF EXISTS payroll CASCADE;

CREATE TABLE payroll (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  period_id UUID NOT NULL REFERENCES payroll_periods(id) ON DELETE CASCADE,
  payroll_number TEXT UNIQUE,
  
  -- Devengados
  base_salary NUMERIC(15, 2) NOT NULL DEFAULT 0,
  transport_allowance NUMERIC(15, 2) DEFAULT 0,
  overtime_pay NUMERIC(15, 2) DEFAULT 0,
  surcharges NUMERIC(15, 2) DEFAULT 0,
  commissions NUMERIC(15, 2) DEFAULT 0,
  salary_bonuses NUMERIC(15, 2) DEFAULT 0,
  non_salary_bonuses NUMERIC(15, 2) DEFAULT 0,
  salary_viatics NUMERIC(15, 2) DEFAULT 0,
  non_salary_viatics NUMERIC(15, 2) DEFAULT 0,
  other_income NUMERIC(15, 2) DEFAULT 0,
  
  -- Totales devengados
  total_salary_income NUMERIC(15, 2) DEFAULT 0,
  total_non_salary_income NUMERIC(15, 2) DEFAULT 0,
  gross_salary NUMERIC(15, 2) DEFAULT 0,
  
  -- Deducciones del empleado
  health_contribution NUMERIC(15, 2) DEFAULT 0,
  pension_contribution NUMERIC(15, 2) DEFAULT 0,
  solidarity_fund NUMERIC(15, 2) DEFAULT 0,
  withholding_tax NUMERIC(15, 2) DEFAULT 0,
  loans NUMERIC(15, 2) DEFAULT 0,
  garnishments NUMERIC(15, 2) DEFAULT 0,
  other_deductions NUMERIC(15, 2) DEFAULT 0,
  total_deductions NUMERIC(15, 2) DEFAULT 0,
  
  -- Salario neto
  net_salary NUMERIC(15, 2) DEFAULT 0,
  
  -- Aportes patronales
  employer_health NUMERIC(15, 2) DEFAULT 0,
  employer_pension NUMERIC(15, 2) DEFAULT 0,
  employer_arl NUMERIC(15, 2) DEFAULT 0,
  compensation_fund NUMERIC(15, 2) DEFAULT 0,
  icbf NUMERIC(15, 2) DEFAULT 0,
  sena NUMERIC(15, 2) DEFAULT 0,
  total_employer_contributions NUMERIC(15, 2) DEFAULT 0,
  
  -- Provisiones
  severance NUMERIC(15, 2) DEFAULT 0,
  severance_interest NUMERIC(15, 2) DEFAULT 0,
  bonus NUMERIC(15, 2) DEFAULT 0,
  vacation NUMERIC(15, 2) DEFAULT 0,
  total_provisions NUMERIC(15, 2) DEFAULT 0,
  
  -- Costo total
  total_cost NUMERIC(15, 2) DEFAULT 0,
  
  payment_method TEXT,
  payment_date DATE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid', 'cancelled')),
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, period_id)
);

-- Tabla de préstamos y libranzas
CREATE TABLE IF NOT EXISTS employee_loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  loan_number TEXT UNIQUE NOT NULL,
  loan_type TEXT NOT NULL CHECK (loan_type IN ('company_loan', 'payroll_deduction', 'garnishment')),
  total_amount NUMERIC(15, 2) NOT NULL,
  installment_amount NUMERIC(15, 2) NOT NULL,
  total_installments INTEGER NOT NULL,
  paid_installments INTEGER DEFAULT 0,
  remaining_amount NUMERIC(15, 2) NOT NULL,
  interest_rate NUMERIC(5, 2) DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE,
  deduction_frequency TEXT DEFAULT 'biweekly' CHECK (deduction_frequency IN ('biweekly', 'monthly')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paid', 'cancelled')),
  description TEXT,
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de cuotas de préstamos
CREATE TABLE IF NOT EXISTS loan_installments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  loan_id UUID NOT NULL REFERENCES employee_loans(id) ON DELETE CASCADE,
  payroll_id UUID REFERENCES payroll(id),
  installment_number INTEGER NOT NULL,
  due_date DATE NOT NULL,
  amount NUMERIC(15, 2) NOT NULL,
  interest_amount NUMERIC(15, 2) DEFAULT 0,
  capital_amount NUMERIC(15, 2) NOT NULL,
  payment_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(loan_id, installment_number)
);

-- Tabla de liquidaciones finales
CREATE TABLE IF NOT EXISTS final_settlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id),
  settlement_number TEXT UNIQUE NOT NULL,
  termination_date DATE NOT NULL,
  termination_type TEXT NOT NULL CHECK (termination_type IN (
    'voluntary_resignation',
    'just_cause_employer',
    'just_cause_employee',
    'mutual_agreement',
    'contract_end'
  )),
  worked_days INTEGER NOT NULL,
  
  -- Pagos pendientes
  pending_salary NUMERIC(15, 2) DEFAULT 0,
  pending_overtime NUMERIC(15, 2) DEFAULT 0,
  
  -- Prestaciones sociales
  severance NUMERIC(15, 2) DEFAULT 0,
  severance_interest NUMERIC(15, 2) DEFAULT 0,
  bonus NUMERIC(15, 2) DEFAULT 0,
  vacation_days INTEGER DEFAULT 0,
  vacation_amount NUMERIC(15, 2) DEFAULT 0,
  
  -- Indemnizaciones
  indemnification NUMERIC(15, 2) DEFAULT 0,
  indemnification_days INTEGER DEFAULT 0,
  
  -- Deducciones
  pending_loans NUMERIC(15, 2) DEFAULT 0,
  other_deductions NUMERIC(15, 2) DEFAULT 0,
  
  -- Totales
  total_payable NUMERIC(15, 2) DEFAULT 0,
  total_deductions NUMERIC(15, 2) DEFAULT 0,
  net_settlement NUMERIC(15, 2) DEFAULT 0,
  
  payment_date DATE,
  payment_method TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid')),
  notes TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de configuración de nómina
CREATE TABLE IF NOT EXISTS payroll_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT NOT NULL,
  description TEXT,
  data_type TEXT CHECK (data_type IN ('number', 'text', 'boolean', 'date')),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID
);

-- Valores de configuración para Colombia 2024
INSERT INTO payroll_settings (setting_key, setting_value, description, data_type) VALUES
('minimum_wage', '1300000', 'Salario mínimo legal mensual vigente', 'number'),
('transport_allowance', '162000', 'Auxilio de transporte legal', 'number'),
('health_employee_rate', '0.04', 'Aporte salud empleado', 'number'),
('pension_employee_rate', '0.04', 'Aporte pensión empleado', 'number'),
('health_employer_rate', '0.085', 'Aporte salud empleador', 'number'),
('pension_employer_rate', '0.12', 'Aporte pensión empleador', 'number'),
('compensation_fund_rate', '0.04', 'Caja de compensación', 'number'),
('icbf_rate', '0.03', 'ICBF', 'number'),
('sena_rate', '0.02', 'SENA', 'number'),
('solidarity_fund_rate', '0.01', 'Fondo de solidaridad (salarios >4 SMLV)', 'number'),
('solidarity_fund_threshold', '5200000', 'Umbral para fondo de solidaridad (4 SMLV)', 'number'),
('max_uvt_for_exempt', '95', 'UVT máximo para no retención', 'number'),
('uvt_value', '47065', 'Valor UVT vigente', 'number')
ON CONFLICT (setting_key) DO NOTHING;

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_payroll_employee ON payroll(employee_id);
CREATE INDEX IF NOT EXISTS idx_payroll_period ON payroll(period_id);
CREATE INDEX IF NOT EXISTS idx_payroll_status ON payroll(status);
CREATE INDEX IF NOT EXISTS idx_novelties_employee ON payroll_novelties(employee_id);
CREATE INDEX IF NOT EXISTS idx_novelties_period ON payroll_novelties(payroll_period_id);
CREATE INDEX IF NOT EXISTS idx_loans_employee ON employee_loans(employee_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON employee_loans(status);

-- Habilitar RLS
ALTER TABLE arl_risk_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_novelties ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_loans ENABLE ROW LEVEL SECURITY;
ALTER TABLE loan_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE final_settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_settings ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Authenticated users can view ARL levels" ON arl_risk_levels FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage ARL levels" ON arl_risk_levels FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view novelties" ON payroll_novelties FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage novelties" ON payroll_novelties FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view periods" ON payroll_periods FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage periods" ON payroll_periods FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view payroll" ON payroll FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage payroll" ON payroll FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view loans" ON employee_loans FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage loans" ON employee_loans FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view installments" ON loan_installments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage installments" ON loan_installments FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view settlements" ON final_settlements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage settlements" ON final_settlements FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view settings" ON payroll_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage settings" ON payroll_settings FOR ALL TO authenticated USING (true);
