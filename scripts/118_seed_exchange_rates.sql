-- =====================================================
-- SCRIPT 118: SEED EXCHANGE RATES
-- Kyros ERP - Initial Exchange Rates Setup
-- =====================================================

-- First ensure currencies exist
INSERT INTO currencies (code, name, symbol, is_base, is_active)
VALUES 
  ('COP', 'Peso Colombiano', '$', true, true),
  ('USD', 'Dólar Estadounidense', 'US$', false, true),
  ('EUR', 'Euro', '€', false, true),
  ('CNY', 'Yuan Chino', '¥', false, true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  symbol = EXCLUDED.symbol,
  is_active = true;

-- Seed initial exchange rates (rates as of late 2024)
-- COP is the base currency

-- COP to other currencies
INSERT INTO exchange_rates (from_currency_code, to_currency_code, rate, effective_date, source, notes)
VALUES
  -- COP to USD (1 COP = ~0.00024 USD, meaning ~4200 COP per USD)
  ('COP', 'USD', 0.000238, CURRENT_DATE, 'Manual', 'Tasa inicial aproximada'),
  -- COP to EUR (1 COP = ~0.00022 EUR)
  ('COP', 'EUR', 0.000220, CURRENT_DATE, 'Manual', 'Tasa inicial aproximada'),
  -- COP to CNY (1 COP = ~0.0017 CNY)
  ('COP', 'CNY', 0.001700, CURRENT_DATE, 'Manual', 'Tasa inicial aproximada')
ON CONFLICT (from_currency_code, to_currency_code, effective_date) DO UPDATE SET
  rate = EXCLUDED.rate,
  source = EXCLUDED.source,
  notes = EXCLUDED.notes,
  updated_at = NOW();

-- Inverse rates (other currencies to COP)
INSERT INTO exchange_rates (from_currency_code, to_currency_code, rate, effective_date, source, notes)
VALUES
  -- USD to COP (1 USD = ~4200 COP)
  ('USD', 'COP', 4200.00, CURRENT_DATE, 'Manual', 'Tasa inicial aproximada'),
  -- EUR to COP (1 EUR = ~4545 COP)
  ('EUR', 'COP', 4545.00, CURRENT_DATE, 'Manual', 'Tasa inicial aproximada'),
  -- CNY to COP (1 CNY = ~588 COP)
  ('CNY', 'COP', 588.00, CURRENT_DATE, 'Manual', 'Tasa inicial aproximada')
ON CONFLICT (from_currency_code, to_currency_code, effective_date) DO UPDATE SET
  rate = EXCLUDED.rate,
  source = EXCLUDED.source,
  notes = EXCLUDED.notes,
  updated_at = NOW();

-- Cross rates between USD, EUR, CNY
INSERT INTO exchange_rates (from_currency_code, to_currency_code, rate, effective_date, source, notes)
VALUES
  -- USD to EUR
  ('USD', 'EUR', 0.92, CURRENT_DATE, 'Manual', 'Tasa cruzada aproximada'),
  -- EUR to USD
  ('EUR', 'USD', 1.09, CURRENT_DATE, 'Manual', 'Tasa cruzada aproximada'),
  -- USD to CNY
  ('USD', 'CNY', 7.24, CURRENT_DATE, 'Manual', 'Tasa cruzada aproximada'),
  -- CNY to USD
  ('CNY', 'USD', 0.14, CURRENT_DATE, 'Manual', 'Tasa cruzada aproximada'),
  -- EUR to CNY
  ('EUR', 'CNY', 7.87, CURRENT_DATE, 'Manual', 'Tasa cruzada aproximada'),
  -- CNY to EUR
  ('CNY', 'EUR', 0.13, CURRENT_DATE, 'Manual', 'Tasa cruzada aproximada')
ON CONFLICT (from_currency_code, to_currency_code, effective_date) DO UPDATE SET
  rate = EXCLUDED.rate,
  source = EXCLUDED.source,
  notes = EXCLUDED.notes,
  updated_at = NOW();

-- Verification
SELECT 
  from_currency_code || ' → ' || to_currency_code as conversion,
  rate,
  effective_date,
  source
FROM exchange_rates
WHERE effective_date = CURRENT_DATE
ORDER BY from_currency_code, to_currency_code;
