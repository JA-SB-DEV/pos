-- Add USD and CNY currencies
INSERT INTO currencies (id, code, name, symbol, decimal_places, is_base, is_active)
VALUES 
  (gen_random_uuid(), 'USD', 'Dólar Estadounidense', '$', 2, false, true),
  (gen_random_uuid(), 'CNY', 'Yuan Chino', '¥', 2, false, true)
ON CONFLICT (code) DO NOTHING;

-- Set COP as base currency if not already set
UPDATE currencies 
SET is_base = true 
WHERE code = 'COP' AND NOT EXISTS (
  SELECT 1 FROM currencies WHERE is_base = true
);
