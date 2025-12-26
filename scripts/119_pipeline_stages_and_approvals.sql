-- =====================================================
-- SCRIPT 119: Pipeline Stages & Approval Rules Setup
-- =====================================================

-- Enable RLS on approval_rules
ALTER TABLE approval_rules ENABLE ROW LEVEL SECURITY;

-- Create policies for approval_rules
DROP POLICY IF EXISTS "Authenticated users can view approval rules" ON approval_rules;
DROP POLICY IF EXISTS "Authenticated users can manage approval rules" ON approval_rules;

CREATE POLICY "Authenticated users can view approval rules" ON approval_rules
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can manage approval rules" ON approval_rules
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Insert default pipeline stages if not exist
INSERT INTO crm_pipeline_stages (id, name, stage_order, color, probability, is_active, description)
VALUES 
  ('a1000000-0000-0000-0000-000000000001', 'Prospecto', 1, '#6366f1', 10, true, 'Lead inicial identificado'),
  ('a1000000-0000-0000-0000-000000000002', 'Calificación', 2, '#8b5cf6', 25, true, 'Evaluando necesidades del cliente'),
  ('a1000000-0000-0000-0000-000000000003', 'Propuesta', 3, '#ec4899', 50, true, 'Propuesta enviada al cliente'),
  ('a1000000-0000-0000-0000-000000000004', 'Negociación', 4, '#f97316', 75, true, 'En proceso de negociación'),
  ('a1000000-0000-0000-0000-000000000005', 'Cierre', 5, '#22c55e', 90, true, 'Próximo a cerrar')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  stage_order = EXCLUDED.stage_order,
  color = EXCLUDED.color,
  probability = EXCLUDED.probability;

-- Remove the check constraint if it exists and recreate with correct values
ALTER TABLE approval_rules DROP CONSTRAINT IF EXISTS approval_rules_condition_type_check;

-- Add the constraint with the correct values we need
ALTER TABLE approval_rules ADD CONSTRAINT approval_rules_condition_type_check 
  CHECK (condition_type IN ('amount_greater_than', 'amount_less_than', 'days_greater_than', 'always', 'quantity_greater_than'));

-- Insert sample approval rules with valid condition types
INSERT INTO approval_rules (module, action, condition_type, condition_value, approval_levels, is_active)
VALUES 
  ('expenses', 'create', 'amount_greater_than', 500000, 1, true),
  ('expenses', 'create', 'amount_greater_than', 2000000, 2, true),
  ('purchases', 'create', 'amount_greater_than', 1000000, 1, true),
  ('purchases', 'create', 'amount_greater_than', 5000000, 2, true),
  ('time_off', 'request', 'days_greater_than', 5, 1, true)
ON CONFLICT DO NOTHING;

-- Create approval_requests table for tracking individual approvals
CREATE TABLE IF NOT EXISTS approval_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  reference_id UUID NOT NULL,
  reference_number TEXT,
  amount NUMERIC DEFAULT 0,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  requested_by UUID REFERENCES auth.users(id),
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  review_comment TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on approval_requests
ALTER TABLE approval_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Authenticated users can view approval requests" ON approval_requests;
DROP POLICY IF EXISTS "Authenticated users can manage approval requests" ON approval_requests;

CREATE POLICY "Authenticated users can view approval requests" ON approval_requests
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Authenticated users can manage approval requests" ON approval_requests
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Insert default attendance config if not exists
INSERT INTO attendance_config (
  id,
  company_latitude,
  company_longitude,
  allowed_radius_meters,
  late_tolerance_minutes,
  default_start_time,
  default_end_time,
  is_active
)
VALUES (
  'c0000000-0000-0000-0000-000000000001',
  4.6097,
  -74.0817,
  100,
  15,
  '08:00',
  '17:00',
  true
)
ON CONFLICT (id) DO NOTHING;

-- Verify setup
SELECT 'Pipeline stages:', COUNT(*) FROM crm_pipeline_stages WHERE is_active = true;
SELECT 'Approval rules:', COUNT(*) FROM approval_rules WHERE is_active = true;
SELECT 'Attendance config:', COUNT(*) FROM attendance_config;
