-- Portal del Cliente
-- Sistema completo para que los clientes puedan acceder a su información

-- Tabla de accesos del portal
CREATE TABLE IF NOT EXISTS customer_portal_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  login_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tabla de solicitudes de cotización desde el portal
CREATE TABLE IF NOT EXISTS customer_quote_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  request_number TEXT UNIQUE NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  requested_delivery_date DATE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewing', 'quoted', 'rejected')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  assigned_to UUID REFERENCES profiles(id),
  quote_id UUID REFERENCES quotes(id),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Items de las solicitudes de cotización
CREATE TABLE IF NOT EXISTS customer_quote_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES customer_quote_requests(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  product_name TEXT NOT NULL,
  description TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  estimated_unit_price NUMERIC(15, 2),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tabla de mensajes del chat de soporte
CREATE TABLE IF NOT EXISTS customer_support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  ticket_number TEXT UNIQUE NOT NULL,
  subject TEXT NOT NULL,
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'billing', 'technical', 'product', 'complaint')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting_customer', 'resolved', 'closed')),
  assigned_to UUID REFERENCES profiles(id),
  first_response_at TIMESTAMP WITH TIME ZONE,
  resolved_at TIMESTAMP WITH TIME ZONE,
  closed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Mensajes del ticket de soporte
CREATE TABLE IF NOT EXISTS customer_support_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES customer_support_tickets(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer', 'staff')),
  sender_id UUID, -- customer_id o user_id dependiendo del sender_type
  message TEXT NOT NULL,
  attachments JSONB,
  is_internal BOOLEAN DEFAULT false, -- Mensajes solo visibles para staff
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Tabla de actividad del portal
CREATE TABLE IF NOT EXISTS customer_portal_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  description TEXT,
  reference_id UUID,
  reference_type TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_portal_access_customer ON customer_portal_access(customer_id);
CREATE INDEX IF NOT EXISTS idx_portal_access_email ON customer_portal_access(email);
CREATE INDEX IF NOT EXISTS idx_quote_requests_customer ON customer_quote_requests(customer_id);
CREATE INDEX IF NOT EXISTS idx_quote_requests_status ON customer_quote_requests(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_customer ON customer_support_tickets(customer_id);
CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON customer_support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_messages_ticket ON customer_support_messages(ticket_id);
CREATE INDEX IF NOT EXISTS idx_portal_activity_customer ON customer_portal_activity(customer_id);

-- RLS Policies
ALTER TABLE customer_portal_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_quote_request_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_support_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_portal_activity ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso para el portal del cliente
CREATE POLICY "Customers can view own portal access"
  ON customer_portal_access FOR SELECT
  USING (auth.uid() IN (SELECT id FROM profiles WHERE email = customer_portal_access.email));

CREATE POLICY "Staff can manage portal access"
  ON customer_portal_access FOR ALL
  USING (auth.uid() IN (SELECT id FROM profiles));

-- Funciones auxiliares
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  counter INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO counter FROM customer_support_tickets;
  new_number := 'TKT-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(counter::TEXT, 4, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION generate_quote_request_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
  counter INTEGER;
BEGIN
  SELECT COUNT(*) + 1 INTO counter FROM customer_quote_requests;
  new_number := 'QR-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(counter::TEXT, 4, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;
