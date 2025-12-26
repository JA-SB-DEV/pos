-- CRM Complete System
-- Pipeline de ventas, oportunidades, interacciones, scoring y automatización

-- Tabla de etapas del pipeline de ventas
CREATE TABLE IF NOT EXISTS crm_pipeline_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  stage_order INTEGER NOT NULL,
  probability NUMERIC(5,2) DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
  color TEXT DEFAULT '#3b82f6',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de oportunidades (leads/deals)
CREATE TABLE IF NOT EXISTS crm_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_number TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  stage_id UUID REFERENCES crm_pipeline_stages(id),
  value NUMERIC(15,2) NOT NULL DEFAULT 0,
  currency_code TEXT DEFAULT 'COP' REFERENCES currencies(code),
  probability NUMERIC(5,2) DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
  expected_close_date DATE,
  actual_close_date DATE,
  status TEXT CHECK (status IN ('open', 'won', 'lost', 'on_hold')) DEFAULT 'open',
  loss_reason TEXT,
  source TEXT CHECK (source IN ('website', 'referral', 'phone', 'email', 'social_media', 'event', 'partner', 'other')),
  assigned_to UUID REFERENCES profiles(id),
  lead_score INTEGER DEFAULT 0 CHECK (lead_score >= 0 AND lead_score <= 100),
  tags TEXT[],
  custom_fields JSONB DEFAULT '{}',
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de historial de interacciones con clientes
CREATE TABLE IF NOT EXISTS crm_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES crm_opportunities(id) ON DELETE SET NULL,
  interaction_type TEXT CHECK (interaction_type IN ('call', 'email', 'meeting', 'note', 'task', 'whatsapp', 'other')) NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  interaction_date TIMESTAMPTZ DEFAULT NOW(),
  duration_minutes INTEGER,
  outcome TEXT CHECK (outcome IN ('positive', 'neutral', 'negative', 'no_answer')),
  next_action TEXT,
  next_action_date TIMESTAMPTZ,
  created_by UUID REFERENCES profiles(id),
  participants UUID[],
  attachments TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de tareas/seguimiento
CREATE TABLE IF NOT EXISTS crm_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES crm_opportunities(id) ON DELETE CASCADE,
  task_type TEXT CHECK (task_type IN ('call', 'email', 'meeting', 'follow_up', 'demo', 'proposal', 'other')) NOT NULL,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')) DEFAULT 'pending',
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  assigned_to UUID REFERENCES profiles(id),
  created_by UUID REFERENCES profiles(id),
  reminder_sent BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de campañas de marketing
CREATE TABLE IF NOT EXISTS crm_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_number TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  campaign_type TEXT CHECK (campaign_type IN ('email', 'social_media', 'event', 'referral', 'paid_ads', 'other')) NOT NULL,
  status TEXT CHECK (status IN ('draft', 'scheduled', 'active', 'paused', 'completed')) DEFAULT 'draft',
  start_date DATE,
  end_date DATE,
  budget NUMERIC(15,2),
  actual_cost NUMERIC(15,2) DEFAULT 0,
  target_audience JSONB DEFAULT '{}',
  goals TEXT,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de participación en campañas
CREATE TABLE IF NOT EXISTS crm_campaign_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES crm_campaigns(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('sent', 'delivered', 'opened', 'clicked', 'converted', 'bounced', 'unsubscribed')) DEFAULT 'sent',
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  opened_at TIMESTAMPTZ,
  clicked_at TIMESTAMPTZ,
  converted_at TIMESTAMPTZ,
  conversion_value NUMERIC(15,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de reglas de scoring de leads
CREATE TABLE IF NOT EXISTS crm_scoring_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  rule_type TEXT CHECK (rule_type IN ('demographic', 'behavior', 'engagement', 'firmographic')) NOT NULL,
  condition JSONB NOT NULL,
  points INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de historial de scoring
CREATE TABLE IF NOT EXISTS crm_scoring_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID REFERENCES crm_opportunities(id) ON DELETE CASCADE,
  rule_id UUID REFERENCES crm_scoring_rules(id) ON DELETE SET NULL,
  points_added INTEGER NOT NULL,
  previous_score INTEGER NOT NULL,
  new_score INTEGER NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear índices para mejor performance
CREATE INDEX IF NOT EXISTS idx_opportunities_customer ON crm_opportunities(customer_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_stage ON crm_opportunities(stage_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_assigned ON crm_opportunities(assigned_to);
CREATE INDEX IF NOT EXISTS idx_opportunities_status ON crm_opportunities(status);
CREATE INDEX IF NOT EXISTS idx_interactions_customer ON crm_interactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_interactions_opportunity ON crm_interactions(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned ON crm_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON crm_tasks(status);

-- Crear etapas por defecto del pipeline
INSERT INTO crm_pipeline_stages (name, description, stage_order, probability, color) VALUES
  ('Prospecto', 'Cliente potencial identificado', 1, 10, '#6b7280'),
  ('Contacto Inicial', 'Primer contacto realizado', 2, 20, '#3b82f6'),
  ('Calificación', 'Lead calificado y necesidades identificadas', 3, 30, '#8b5cf6'),
  ('Propuesta', 'Propuesta comercial enviada', 4, 50, '#f59e0b'),
  ('Negociación', 'En proceso de negociación', 5, 70, '#10b981'),
  ('Cierre', 'Listo para cerrar', 6, 90, '#22c55e'),
  ('Ganado', 'Oportunidad ganada', 7, 100, '#16a34a')
ON CONFLICT DO NOTHING;

-- Función para calcular el scoring automático
CREATE OR REPLACE FUNCTION calculate_lead_score(opp_id UUID)
RETURNS INTEGER AS $$
DECLARE
  total_score INTEGER := 0;
  rule RECORD;
BEGIN
  -- Recorrer todas las reglas activas de scoring
  FOR rule IN 
    SELECT * FROM crm_scoring_rules WHERE is_active = true
  LOOP
    -- Aquí se evaluarían las condiciones (simplificado)
    total_score := total_score + rule.points;
  END LOOP;
  
  -- Asegurar que el score esté entre 0 y 100
  total_score := LEAST(GREATEST(total_score, 0), 100);
  
  RETURN total_score;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar el scoring cuando cambia una oportunidad
CREATE OR REPLACE FUNCTION update_opportunity_score()
RETURNS TRIGGER AS $$
BEGIN
  NEW.lead_score := calculate_lead_score(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_opportunity_score
  BEFORE INSERT OR UPDATE ON crm_opportunities
  FOR EACH ROW
  EXECUTE FUNCTION update_opportunity_score();

-- Función para generar número de oportunidad
CREATE OR REPLACE FUNCTION generate_opportunity_number()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  new_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(opportunity_number FROM 5) AS INTEGER)), 0) + 1
  INTO next_num
  FROM crm_opportunities
  WHERE opportunity_number ~ '^OPP-[0-9]+$';
  
  new_number := 'OPP-' || LPAD(next_num::TEXT, 6, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger para generar número automático
CREATE OR REPLACE FUNCTION set_opportunity_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.opportunity_number IS NULL OR NEW.opportunity_number = '' THEN
    NEW.opportunity_number := generate_opportunity_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_opportunity_number
  BEFORE INSERT ON crm_opportunities
  FOR EACH ROW
  EXECUTE FUNCTION set_opportunity_number();

-- Función para generar número de campaña
CREATE OR REPLACE FUNCTION generate_campaign_number()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  new_number TEXT;
BEGIN
  SELECT COALESCE(MAX(CAST(SUBSTRING(campaign_number FROM 5) AS INTEGER)), 0) + 1
  INTO next_num
  FROM crm_campaigns
  WHERE campaign_number ~ '^CMP-[0-9]+$';
  
  new_number := 'CMP-' || LPAD(next_num::TEXT, 6, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Función para setear número de campaña
CREATE OR REPLACE FUNCTION set_campaign_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.campaign_number IS NULL OR NEW.campaign_number = '' THEN
    NEW.campaign_number := generate_campaign_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_campaign_number
  BEFORE INSERT ON crm_campaigns
  FOR EACH ROW
  EXECUTE FUNCTION set_campaign_number();

-- Habilitar RLS en todas las tablas CRM
ALTER TABLE crm_pipeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_campaign_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_scoring_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_scoring_history ENABLE ROW LEVEL SECURITY;

-- Políticas RLS básicas
CREATE POLICY "Authenticated users can view pipeline stages" ON crm_pipeline_stages FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage pipeline stages" ON crm_pipeline_stages FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view opportunities" ON crm_opportunities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage opportunities" ON crm_opportunities FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view interactions" ON crm_interactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage interactions" ON crm_interactions FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view tasks" ON crm_tasks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage tasks" ON crm_tasks FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view campaigns" ON crm_campaigns FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage campaigns" ON crm_campaigns FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view campaign participants" ON crm_campaign_participants FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage campaign participants" ON crm_campaign_participants FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view scoring rules" ON crm_scoring_rules FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage scoring rules" ON crm_scoring_rules FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view scoring history" ON crm_scoring_history FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert scoring history" ON crm_scoring_history FOR INSERT TO authenticated WITH CHECK (true);
