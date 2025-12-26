-- Add email fields to campaigns table
ALTER TABLE crm_campaigns 
ADD COLUMN IF NOT EXISTS subject TEXT,
ADD COLUMN IF NOT EXISTS body_content TEXT,
ADD COLUMN IF NOT EXISTS sent_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS open_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS click_count INTEGER DEFAULT 0;

-- Ensure campaign_participants has status tracking
-- It already has 'status', 'opened_at', 'clicked_at' per schema 034

-- Create policy for authenticated users to manage campaigns if not exists
-- (Already exists in 034, checking just in case)
