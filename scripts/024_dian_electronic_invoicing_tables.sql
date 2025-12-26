-- Tabla de configuración de empresa para facturación electrónica DIAN
CREATE TABLE IF NOT EXISTS dian_company_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Datos de la empresa
  business_name TEXT NOT NULL,
  trade_name TEXT,
  nit TEXT NOT NULL,
  dv TEXT NOT NULL, -- Dígito de verificación
  tax_regime TEXT NOT NULL DEFAULT 'responsable_iva', -- responsable_iva, no_responsable_iva, gran_contribuyente
  economic_activity_code TEXT,
  economic_activity_description TEXT,
  
  -- Dirección
  address TEXT NOT NULL,
  city_code TEXT NOT NULL,
  city_name TEXT NOT NULL,
  department_code TEXT NOT NULL,
  department_name TEXT NOT NULL,
  country_code TEXT DEFAULT 'CO',
  postal_code TEXT,
  
  -- Contacto
  phone TEXT,
  email TEXT NOT NULL,
  
  -- Configuración DIAN
  software_id TEXT, -- ID del software habilitado
  software_pin TEXT, -- PIN del software
  test_set_id TEXT, -- ID del set de pruebas
  environment TEXT DEFAULT 'test', -- test, production
  
  -- Certificado digital
  certificate_file_url TEXT,
  certificate_password TEXT,
  certificate_expiry DATE,
  
  -- Estado
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

-- Tabla de resoluciones de facturación
CREATE TABLE IF NOT EXISTS dian_resolutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resolution_number TEXT NOT NULL,
  resolution_date DATE NOT NULL,
  prefix TEXT NOT NULL,
  range_from BIGINT NOT NULL,
  range_to BIGINT NOT NULL,
  current_number BIGINT NOT NULL,
  valid_from DATE NOT NULL,
  valid_to DATE NOT NULL,
  technical_key TEXT, -- Clave técnica para ambiente de pruebas
  document_type TEXT NOT NULL DEFAULT 'invoice', -- invoice, credit_note, debit_note
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id)
);

-- Tabla de facturas electrónicas enviadas a DIAN
CREATE TABLE IF NOT EXISTS dian_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Referencia al documento original
  document_type TEXT NOT NULL, -- invoice, credit_note, debit_note
  document_id UUID NOT NULL,
  
  -- Datos de la factura electrónica
  prefix TEXT NOT NULL,
  number BIGINT NOT NULL,
  cufe TEXT, -- Código Único de Factura Electrónica
  qr_code TEXT,
  
  -- XML y respuestas
  xml_content TEXT,
  xml_signed TEXT,
  dian_response TEXT,
  dian_status TEXT DEFAULT 'pending', -- pending, sent, accepted, rejected, error
  dian_track_id TEXT,
  dian_errors JSONB,
  
  -- Timestamps
  issue_date TIMESTAMPTZ NOT NULL,
  sent_at TIMESTAMPTZ,
  accepted_at TIMESTAMPTZ,
  
  -- Archivos
  pdf_url TEXT,
  xml_url TEXT,
  attached_document_url TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  
  UNIQUE(prefix, number)
);

-- Tabla de log de eventos DIAN
CREATE TABLE IF NOT EXISTS dian_event_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES dian_documents(id),
  event_type TEXT NOT NULL, -- generation, signing, sending, response, error
  event_data JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_dian_documents_document ON dian_documents(document_type, document_id);
CREATE INDEX IF NOT EXISTS idx_dian_documents_status ON dian_documents(dian_status);
CREATE INDEX IF NOT EXISTS idx_dian_documents_cufe ON dian_documents(cufe);
CREATE INDEX IF NOT EXISTS idx_dian_resolutions_active ON dian_resolutions(is_active, document_type);

-- Políticas RLS
ALTER TABLE dian_company_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE dian_resolutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE dian_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE dian_event_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view DIAN config" ON dian_company_config FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage DIAN config" ON dian_company_config FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view resolutions" ON dian_resolutions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage resolutions" ON dian_resolutions FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view DIAN documents" ON dian_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can manage DIAN documents" ON dian_documents FOR ALL TO authenticated USING (true);

CREATE POLICY "Authenticated users can view DIAN logs" ON dian_event_log FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert DIAN logs" ON dian_event_log FOR INSERT TO authenticated WITH CHECK (true);
