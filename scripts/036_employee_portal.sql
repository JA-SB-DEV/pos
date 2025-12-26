-- Portal de Empleados

-- Tabla de accesos al portal de empleados
CREATE TABLE IF NOT EXISTS employee_portal_access (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  password_reset_token TEXT,
  password_reset_expires TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de solicitudes de permisos/vacaciones
CREATE TABLE IF NOT EXISTS time_off_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL CHECK (request_type IN ('vacation', 'sick_leave', 'personal_leave', 'maternity', 'paternity', 'unpaid_leave')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_days INTEGER NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  review_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de documentos del empleado
CREATE TABLE IF NOT EXISTS employee_documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('contract', 'payslip', 'certificate', 'policy', 'other')),
  document_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  description TEXT,
  uploaded_by UUID REFERENCES profiles(id),
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_visible_to_employee BOOLEAN DEFAULT true
);

-- RLS para portal de empleados
ALTER TABLE employee_portal_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_off_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE employee_documents ENABLE ROW LEVEL SECURITY;

-- Políticas para employee_portal_access
CREATE POLICY "Employees can view own portal access"
  ON employee_portal_access FOR SELECT
  USING (auth.uid() IN (SELECT id FROM profiles WHERE email = employee_portal_access.email));

-- Políticas para time_off_requests
CREATE POLICY "Employees can view own requests"
  ON time_off_requests FOR SELECT
  USING (employee_id IN (SELECT id FROM employees WHERE email = (SELECT email FROM profiles WHERE id = auth.uid())));

CREATE POLICY "Employees can insert own requests"
  ON time_off_requests FOR INSERT
  WITH CHECK (employee_id IN (SELECT id FROM employees WHERE email = (SELECT email FROM profiles WHERE id = auth.uid())));

CREATE POLICY "Employees can update own pending requests"
  ON time_off_requests FOR UPDATE
  USING (employee_id IN (SELECT id FROM employees WHERE email = (SELECT email FROM profiles WHERE id = auth.uid())) AND status = 'pending');

CREATE POLICY "Managers can view all requests"
  ON time_off_requests FOR SELECT
  USING (auth.uid() IN (SELECT id FROM profiles));

CREATE POLICY "Managers can update requests"
  ON time_off_requests FOR UPDATE
  USING (auth.uid() IN (SELECT id FROM profiles));

-- Políticas para employee_documents
CREATE POLICY "Employees can view own visible documents"
  ON employee_documents FOR SELECT
  USING (employee_id IN (SELECT id FROM employees WHERE email = (SELECT email FROM profiles WHERE id = auth.uid())) AND is_visible_to_employee = true);

CREATE POLICY "Admins can manage documents"
  ON employee_documents FOR ALL
  USING (auth.uid() IN (SELECT id FROM profiles));

-- Índices
CREATE INDEX idx_time_off_requests_employee ON time_off_requests(employee_id);
CREATE INDEX idx_time_off_requests_status ON time_off_requests(status);
CREATE INDEX idx_employee_documents_employee ON employee_documents(employee_id);
