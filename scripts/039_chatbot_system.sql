-- Sistema de Chatbot con IA
-- Almacena conversaciones e interacciones del chatbot

-- Tabla de conversaciones del chatbot
CREATE TABLE IF NOT EXISTS chatbot_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  last_message_at TIMESTAMP WITH TIME ZONE,
  is_archived BOOLEAN DEFAULT false,
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Tabla de mensajes del chatbot
CREATE TABLE IF NOT EXISTS chatbot_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES chatbot_conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT,
  tool_calls JSONB,
  tool_results JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb
);

-- Tabla para estadísticas de uso del chatbot
CREATE TABLE IF NOT EXISTS chatbot_usage_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES chatbot_conversations(id) ON DELETE CASCADE,
  tool_name TEXT,
  tokens_used INTEGER,
  execution_time_ms INTEGER,
  was_successful BOOLEAN,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_chatbot_conversations_user ON chatbot_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_messages_conversation ON chatbot_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_usage_user ON chatbot_usage_stats(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_usage_conversation ON chatbot_usage_stats(conversation_id);

-- RLS Policies
ALTER TABLE chatbot_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_usage_stats ENABLE ROW LEVEL SECURITY;

-- Users can view their own conversations
CREATE POLICY "Users can view own conversations"
  ON chatbot_conversations FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own conversations
CREATE POLICY "Users can create own conversations"
  ON chatbot_conversations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own conversations
CREATE POLICY "Users can update own conversations"
  ON chatbot_conversations FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can view messages from their conversations
CREATE POLICY "Users can view own messages"
  ON chatbot_messages FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM chatbot_conversations
    WHERE chatbot_conversations.id = chatbot_messages.conversation_id
    AND chatbot_conversations.user_id = auth.uid()
  ));

-- Users can insert messages to their conversations
CREATE POLICY "Users can insert own messages"
  ON chatbot_messages FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM chatbot_conversations
    WHERE chatbot_conversations.id = chatbot_messages.conversation_id
    AND chatbot_conversations.user_id = auth.uid()
  ));

-- Users can view their own usage stats
CREATE POLICY "Users can view own usage stats"
  ON chatbot_usage_stats FOR SELECT
  USING (auth.uid() = user_id);

-- System can insert usage stats
CREATE POLICY "System can insert usage stats"
  ON chatbot_usage_stats FOR INSERT
  WITH CHECK (true);
