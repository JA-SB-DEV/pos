-- Crear tabla para configuración de plantillas de impresión
CREATE TABLE IF NOT EXISTS print_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_name TEXT NOT NULL,
  template_type TEXT NOT NULL CHECK (template_type IN ('carta', 'a4', 'thermal')),
  company_name TEXT,
  company_logo_url TEXT,
  company_address TEXT,
  company_phone TEXT,
  company_email TEXT,
  company_tax_id TEXT,
  company_website TEXT,
  header_color TEXT DEFAULT '#1a1a1a',
  accent_color TEXT DEFAULT '#3b82f6',
  font_family TEXT DEFAULT 'Helvetica',
  show_logo BOOLEAN DEFAULT true,
  show_watermark BOOLEAN DEFAULT false,
  watermark_text TEXT DEFAULT 'COPIA',
  footer_text TEXT,
  is_default BOOLEAN DEFAULT false,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE print_templates ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad
CREATE POLICY "Authenticated users can view print templates"
  ON print_templates FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert print templates"
  ON print_templates FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update print templates"
  ON print_templates FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete print templates"
  ON print_templates FOR DELETE
  TO authenticated
  USING (true);

-- Insertar plantilla por defecto
INSERT INTO print_templates (
  template_name,
  template_type,
  company_name,
  company_address,
  company_phone,
  company_email,
  footer_text,
  is_default
) VALUES (
  'Plantilla Estándar',
  'carta',
  'Kyros ERP',
  'Calle Principal #123, Ciudad, País',
  '+57 300 123 4567',
  'contacto@kyroserp.com',
  'Gracias por su negocio. Para cualquier consulta, contáctenos.',
  true
);

-- Índices
CREATE INDEX idx_print_templates_default ON print_templates(is_default) WHERE is_default = true;
CREATE INDEX idx_print_templates_type ON print_templates(template_type);
