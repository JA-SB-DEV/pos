-- Mejoras al módulo de RRHH

-- Tabla de períodos de nómina
CREATE TABLE IF NOT EXISTS payroll_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  payment_date date NOT NULL,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'calculated', 'approved', 'paid')),
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  approved_at timestamptz,
  paid_at timestamptz
);

-- Tabla de desprendibles de nómina
CREATE TABLE IF NOT EXISTS payroll_slips (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  period_id uuid REFERENCES payroll_periods(id) NOT NULL,
  employee_id uuid REFERENCES employees(id) NOT NULL,
  base_salary numeric(12,2) NOT NULL,
  overtime_hours numeric(5,2) DEFAULT 0,
  overtime_amount numeric(12,2) DEFAULT 0,
  bonuses numeric(12,2) DEFAULT 0,
  commissions numeric(12,2) DEFAULT 0,
  total_earnings numeric(12,2) NOT NULL,
  health_deduction numeric(12,2) DEFAULT 0,
  pension_deduction numeric(12,2) DEFAULT 0,
  solidarity_fund numeric(12,2) DEFAULT 0,
  loan_deductions numeric(12,2) DEFAULT 0,
  other_deductions numeric(12,2) DEFAULT 0,
  total_deductions numeric(12,2) NOT NULL,
  net_payment numeric(12,2) NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(period_id, employee_id)
);

-- Función para calcular nómina automáticamente
CREATE OR REPLACE FUNCTION calculate_payroll_for_period(p_period_id uuid)
RETURNS void AS $$
DECLARE
  v_employee RECORD;
  v_base_salary numeric;
  v_health_ded numeric;
  v_pension_ded numeric;
  v_total_earnings numeric;
  v_total_deductions numeric;
  v_net_payment numeric;
BEGIN
  -- Iterar sobre todos los empleados activos
  FOR v_employee IN 
    SELECT * FROM employees WHERE status = 'active'
  LOOP
    v_base_salary := v_employee.salary;
    
    -- Calcular deducciones (4% salud, 4% pensión)
    v_health_ded := v_base_salary * 0.04;
    v_pension_ded := v_base_salary * 0.04;
    
    v_total_earnings := v_base_salary;
    v_total_deductions := v_health_ded + v_pension_ded;
    v_net_payment := v_total_earnings - v_total_deductions;
    
    -- Insertar o actualizar desprendible
    INSERT INTO payroll_slips (
      period_id,
      employee_id,
      base_salary,
      total_earnings,
      health_deduction,
      pension_deduction,
      total_deductions,
      net_payment
    ) VALUES (
      p_period_id,
      v_employee.id,
      v_base_salary,
      v_total_earnings,
      v_health_ded,
      v_pension_ded,
      v_total_deductions,
      v_net_payment
    )
    ON CONFLICT (period_id, employee_id) 
    DO UPDATE SET
      base_salary = EXCLUDED.base_salary,
      total_earnings = EXCLUDED.total_earnings,
      health_deduction = EXCLUDED.health_deduction,
      pension_deduction = EXCLUDED.pension_deduction,
      total_deductions = EXCLUDED.total_deductions,
      net_payment = EXCLUDED.net_payment;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Vista de resumen de nómina por período
CREATE OR REPLACE VIEW payroll_period_summary AS
SELECT
  pp.id as period_id,
  pp.period_name,
  pp.start_date,
  pp.end_date,
  pp.payment_date,
  pp.status,
  COUNT(ps.id) as total_employees,
  SUM(ps.total_earnings) as total_earnings,
  SUM(ps.total_deductions) as total_deductions,
  SUM(ps.net_payment) as total_net_payment
FROM payroll_periods pp
LEFT JOIN payroll_slips ps ON pp.id = ps.period_id
GROUP BY pp.id, pp.period_name, pp.start_date, pp.end_date, pp.payment_date, pp.status;

-- RLS
ALTER TABLE payroll_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_slips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view payroll periods" ON payroll_periods FOR SELECT USING (true);
CREATE POLICY "Users can create payroll periods" ON payroll_periods FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update payroll periods" ON payroll_periods FOR UPDATE USING (true);

CREATE POLICY "Users can view payroll slips" ON payroll_slips FOR SELECT USING (true);
CREATE POLICY "Users can create payroll slips" ON payroll_slips FOR INSERT WITH CHECK (true);
