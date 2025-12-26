-- Mejoras al módulo CRM

-- Tabla de tareas
CREATE TABLE IF NOT EXISTS crm_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  opportunity_id uuid REFERENCES crm_opportunities(id),
  customer_id uuid REFERENCES customers(id),
  assigned_to uuid REFERENCES profiles(id),
  due_date date,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  completed_at timestamptz,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabla de emails
CREATE TABLE IF NOT EXISTS crm_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) NOT NULL,
  opportunity_id uuid REFERENCES crm_opportunities(id),
  subject text NOT NULL,
  body text NOT NULL,
  sent_to text NOT NULL,
  sent_by uuid REFERENCES profiles(id),
  sent_at timestamptz DEFAULT now(),
  opened_at timestamptz,
  clicked_at timestamptz,
  replied_at timestamptz,
  status text DEFAULT 'sent' CHECK (status IN ('draft', 'sent', 'delivered', 'opened', 'failed'))
);

-- Tabla de templates de email
CREATE TABLE IF NOT EXISTS crm_email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  category text,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_crm_tasks_assigned ON crm_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_crm_tasks_opportunity ON crm_tasks(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_crm_emails_customer ON crm_emails(customer_id);
CREATE INDEX IF NOT EXISTS idx_crm_emails_opportunity ON crm_emails(opportunity_id);

-- RLS
ALTER TABLE crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tasks" ON crm_tasks FOR SELECT USING (true);
CREATE POLICY "Users can create tasks" ON crm_tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update tasks" ON crm_tasks FOR UPDATE USING (true);

CREATE POLICY "Users can view emails" ON crm_emails FOR SELECT USING (true);
CREATE POLICY "Users can create emails" ON crm_emails FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view templates" ON crm_email_templates FOR SELECT USING (true);
CREATE POLICY "Users can create templates" ON crm_email_templates FOR INSERT WITH CHECK (true);
