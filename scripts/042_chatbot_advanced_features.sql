-- Sistema Avanzado de Chatbot
-- Agrega funcionalidades avanzadas: favoritos, feedback, sugerencias, y más

-- Tabla para favoritos/mensajes marcados
CREATE TABLE IF NOT EXISTS chatbot_favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message_id UUID REFERENCES chatbot_messages(id) ON DELETE CASCADE NOT NULL,
  note TEXT,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, message_id)
);

-- Tabla para feedback de respuestas
CREATE TABLE IF NOT EXISTS chatbot_feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  message_id UUID REFERENCES chatbot_messages(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating IN (-1, 1)), -- thumbs up/down
  feedback_text TEXT,
  sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, message_id)
);

-- Tabla para sugerencias de consultas frecuentes
CREATE TABLE IF NOT EXISTS chatbot_suggestions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  display_text TEXT NOT NULL,
  order_index INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla para recordatorios programados
CREATE TABLE IF NOT EXISTS chatbot_reminders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  conversation_id UUID REFERENCES chatbot_conversations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  reminder_type TEXT NOT NULL, -- 'payment', 'meeting', 'task', 'custom'
  reminder_datetime TIMESTAMP WITH TIME ZONE NOT NULL,
  is_sent BOOLEAN DEFAULT FALSE,
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla para análisis de sentimiento
CREATE TABLE IF NOT EXISTS chatbot_sentiment_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES chatbot_conversations(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  sentiment_score NUMERIC(3, 2) CHECK (sentiment_score BETWEEN -1 AND 1),
  sentiment_label TEXT CHECK (sentiment_label IN ('very_negative', 'negative', 'neutral', 'positive', 'very_positive')),
  frustration_detected BOOLEAN DEFAULT FALSE,
  escalated_to_human BOOLEAN DEFAULT FALSE,
  analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla para configuración de usuario del chatbot
CREATE TABLE IF NOT EXISTS chatbot_user_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  language TEXT DEFAULT 'es',
  voice_enabled BOOLEAN DEFAULT FALSE,
  notifications_enabled BOOLEAN DEFAULT TRUE,
  notification_channels JSONB DEFAULT '{"email": true, "push": false}'::jsonb,
  theme TEXT DEFAULT 'light',
  compact_mode BOOLEAN DEFAULT FALSE,
  auto_suggestions BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla para exportaciones de conversaciones
CREATE TABLE IF NOT EXISTS chatbot_exports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  conversation_id UUID REFERENCES chatbot_conversations(id) ON DELETE CASCADE,
  export_format TEXT CHECK (export_format IN ('pdf', 'txt', 'json')),
  file_url TEXT,
  status TEXT CHECK (status IN ('pending', 'completed', 'failed')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_chatbot_favorites_user ON chatbot_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_favorites_message ON chatbot_favorites(message_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_feedback_user ON chatbot_feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_feedback_rating ON chatbot_feedback(rating);
CREATE INDEX IF NOT EXISTS idx_chatbot_suggestions_active ON chatbot_suggestions(is_active, order_index);
CREATE INDEX IF NOT EXISTS idx_chatbot_reminders_user_datetime ON chatbot_reminders(user_id, reminder_datetime);
CREATE INDEX IF NOT EXISTS idx_chatbot_reminders_unsent ON chatbot_reminders(is_sent, reminder_datetime);
CREATE INDEX IF NOT EXISTS idx_chatbot_sentiment_conversation ON chatbot_sentiment_analysis(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_sentiment_frustration ON chatbot_sentiment_analysis(frustration_detected);

-- RLS
ALTER TABLE chatbot_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_sentiment_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_exports ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can view own favorites"
ON chatbot_favorites FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own favorites"
ON chatbot_favorites FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Users can view own feedback"
ON chatbot_feedback FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own feedback"
ON chatbot_feedback FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Everyone can view active suggestions"
ON chatbot_suggestions FOR SELECT
USING (is_active = TRUE);

CREATE POLICY "Admins can manage suggestions"
ON chatbot_suggestions FOR ALL
USING (EXISTS (
  SELECT 1 FROM profiles
  WHERE profiles.id = auth.uid()
  AND profiles.role = 'admin'
));

CREATE POLICY "Users can view own reminders"
ON chatbot_reminders FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own reminders"
ON chatbot_reminders FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Users can view own sentiment analysis"
ON chatbot_sentiment_analysis FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "System can insert sentiment analysis"
ON chatbot_sentiment_analysis FOR INSERT
WITH CHECK (TRUE);

CREATE POLICY "Users can view own settings"
ON chatbot_user_settings FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own settings"
ON chatbot_user_settings FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Users can view own exports"
ON chatbot_exports FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own exports"
ON chatbot_exports FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Insertar sugerencias predefinidas
INSERT INTO chatbot_suggestions (category, question, display_text, order_index) VALUES
('ventas', 'Muéstrame las estadísticas de ventas del último mes', 'Estadísticas de ventas', 1),
('ventas', 'Crear una nueva factura', 'Crear factura', 2),
('ventas', 'Listar clientes activos', 'Ver clientes', 3),
('inventario', '¿Qué productos tienen stock bajo?', 'Stock bajo', 4),
('inventario', 'Listar todos los productos', 'Ver productos', 5),
('inventario', 'Crear un nuevo producto', 'Crear producto', 6),
('clientes', 'Crear un nuevo cliente', 'Nuevo cliente', 7),
('clientes', 'Buscar cliente por nombre', 'Buscar cliente', 8),
('proveedores', 'Listar proveedores activos', 'Ver proveedores', 9),
('proveedores', 'Crear un nuevo proveedor', 'Nuevo proveedor', 10),
('reportes', 'Generar reporte de ventas mensual', 'Reporte ventas', 11),
('reportes', 'Ver estado del inventario', 'Reporte inventario', 12)
ON CONFLICT DO NOTHING;
