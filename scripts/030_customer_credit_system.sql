-- Sistema completo de crédito para clientes
-- Permite ventas a crédito con cuotas mensuales o quincenales

-- ============================================
-- TABLA: credit_agreements (Acuerdos de Crédito)
-- ============================================
CREATE TABLE IF NOT EXISTS credit_agreements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agreement_number TEXT UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    invoice_id UUID REFERENCES sales_invoices(id) ON DELETE SET NULL,
    
    -- Detalles del crédito
    total_amount NUMERIC(15,2) NOT NULL,
    interest_rate NUMERIC(5,2) DEFAULT 0.00, -- Tasa de interés anual
    number_of_installments INTEGER NOT NULL,
    installment_frequency TEXT NOT NULL CHECK (installment_frequency IN ('monthly', 'biweekly', 'weekly')),
    installment_amount NUMERIC(15,2) NOT NULL,
    
    -- Fechas
    agreement_date DATE NOT NULL DEFAULT CURRENT_DATE,
    first_payment_date DATE NOT NULL,
    last_payment_date DATE NOT NULL,
    
    -- Estado
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'defaulted', 'cancelled')),
    paid_installments INTEGER DEFAULT 0,
    remaining_amount NUMERIC(15,2) NOT NULL,
    
    -- Observaciones
    terms_and_conditions TEXT,
    notes TEXT,
    
    -- Auditoría
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES profiles(id),
    
    CONSTRAINT valid_installments CHECK (number_of_installments > 0),
    CONSTRAINT valid_interest_rate CHECK (interest_rate >= 0),
    CONSTRAINT valid_amounts CHECK (total_amount > 0 AND installment_amount > 0)
);

-- ============================================
-- TABLA: credit_installments (Cuotas de Crédito)
-- ============================================
CREATE TABLE IF NOT EXISTS credit_installments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agreement_id UUID NOT NULL REFERENCES credit_agreements(id) ON DELETE CASCADE,
    
    -- Detalles de la cuota
    installment_number INTEGER NOT NULL,
    due_date DATE NOT NULL,
    capital_amount NUMERIC(15,2) NOT NULL,
    interest_amount NUMERIC(15,2) DEFAULT 0.00,
    total_amount NUMERIC(15,2) NOT NULL,
    
    -- Estado del pago
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue', 'partial')),
    paid_amount NUMERIC(15,2) DEFAULT 0.00,
    remaining_amount NUMERIC(15,2) NOT NULL,
    payment_date DATE,
    payment_method TEXT,
    payment_reference TEXT,
    
    -- Mora
    days_overdue INTEGER DEFAULT 0,
    late_fee NUMERIC(15,2) DEFAULT 0.00,
    
    -- Observaciones
    notes TEXT,
    
    -- Auditoría
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT unique_installment_per_agreement UNIQUE (agreement_id, installment_number),
    CONSTRAINT valid_amounts CHECK (total_amount = capital_amount + interest_amount)
);

-- ============================================
-- TABLA: credit_payments (Pagos de Crédito)
-- ============================================
CREATE TABLE IF NOT EXISTS credit_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_number TEXT UNIQUE NOT NULL,
    agreement_id UUID NOT NULL REFERENCES credit_agreements(id) ON DELETE CASCADE,
    installment_id UUID REFERENCES credit_installments(id) ON DELETE SET NULL,
    
    -- Detalles del pago
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    amount NUMERIC(15,2) NOT NULL,
    payment_method TEXT NOT NULL,
    reference TEXT,
    
    -- Observaciones
    notes TEXT,
    receipt_url TEXT,
    
    -- Auditoría
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID REFERENCES profiles(id),
    
    CONSTRAINT valid_payment_amount CHECK (amount > 0)
);

-- ============================================
-- ÍNDICES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_credit_agreements_customer ON credit_agreements(customer_id);
CREATE INDEX IF NOT EXISTS idx_credit_agreements_status ON credit_agreements(status);
CREATE INDEX IF NOT EXISTS idx_credit_agreements_invoice ON credit_agreements(invoice_id);

CREATE INDEX IF NOT EXISTS idx_credit_installments_agreement ON credit_installments(agreement_id);
CREATE INDEX IF NOT EXISTS idx_credit_installments_status ON credit_installments(status);
CREATE INDEX IF NOT EXISTS idx_credit_installments_due_date ON credit_installments(due_date);

CREATE INDEX IF NOT EXISTS idx_credit_payments_agreement ON credit_payments(agreement_id);
CREATE INDEX IF NOT EXISTS idx_credit_payments_installment ON credit_payments(installment_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE credit_agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_payments ENABLE ROW LEVEL SECURITY;

-- Políticas para credit_agreements
CREATE POLICY "Authenticated users can view credit agreements" ON credit_agreements FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert credit agreements" ON credit_agreements FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update credit agreements" ON credit_agreements FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete credit agreements" ON credit_agreements FOR DELETE USING (auth.role() = 'authenticated');

-- Políticas para credit_installments
CREATE POLICY "Authenticated users can view credit installments" ON credit_installments FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert credit installments" ON credit_installments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update credit installments" ON credit_installments FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete credit installments" ON credit_installments FOR DELETE USING (auth.role() = 'authenticated');

-- Políticas para credit_payments
CREATE POLICY "Authenticated users can view credit payments" ON credit_payments FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can insert credit payments" ON credit_payments FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update credit payments" ON credit_payments FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete credit payments" ON credit_payments FOR DELETE USING (auth.role() = 'authenticated');

-- ============================================
-- FUNCTION: Generar cuotas automáticamente
-- ============================================
CREATE OR REPLACE FUNCTION generate_credit_installments()
RETURNS TRIGGER AS $$
DECLARE
    v_installment_number INTEGER;
    v_due_date DATE;
    v_capital_per_installment NUMERIC;
    v_interest_per_installment NUMERIC;
    v_total_per_installment NUMERIC;
    v_total_interest NUMERIC;
    v_frequency_days INTEGER;
BEGIN
    -- Determinar días según frecuencia
    v_frequency_days := CASE NEW.installment_frequency
        WHEN 'weekly' THEN 7
        WHEN 'biweekly' THEN 15
        WHEN 'monthly' THEN 30
    END;
    
    -- Calcular interés total
    v_total_interest := NEW.total_amount * (NEW.interest_rate / 100);
    
    -- Calcular montos por cuota
    v_interest_per_installment := v_total_interest / NEW.number_of_installments;
    v_capital_per_installment := NEW.total_amount / NEW.number_of_installments;
    v_total_per_installment := NEW.installment_amount;
    
    -- Generar cuotas
    FOR v_installment_number IN 1..NEW.number_of_installments LOOP
        v_due_date := NEW.first_payment_date + ((v_installment_number - 1) * v_frequency_days);
        
        INSERT INTO credit_installments (
            agreement_id,
            installment_number,
            due_date,
            capital_amount,
            interest_amount,
            total_amount,
            remaining_amount,
            status
        ) VALUES (
            NEW.id,
            v_installment_number,
            v_due_date,
            v_capital_per_installment,
            v_interest_per_installment,
            v_total_per_installment,
            v_total_per_installment,
            'pending'
        );
    END LOOP;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER: Generar cuotas al crear acuerdo
-- ============================================
CREATE TRIGGER trg_generate_installments
AFTER INSERT ON credit_agreements
FOR EACH ROW
EXECUTE FUNCTION generate_credit_installments();

-- ============================================
-- FUNCTION: Actualizar estado del acuerdo
-- ============================================
CREATE OR REPLACE FUNCTION update_credit_agreement_status()
RETURNS TRIGGER AS $$
DECLARE
    v_paid_count INTEGER;
    v_total_count INTEGER;
    v_remaining NUMERIC;
BEGIN
    -- Contar cuotas pagadas y totales
    SELECT 
        COUNT(*) FILTER (WHERE status = 'paid'),
        COUNT(*),
        SUM(remaining_amount)
    INTO v_paid_count, v_total_count, v_remaining
    FROM credit_installments
    WHERE agreement_id = NEW.agreement_id;
    
    -- Actualizar acuerdo de crédito
    UPDATE credit_agreements
    SET 
        paid_installments = v_paid_count,
        remaining_amount = COALESCE(v_remaining, 0),
        status = CASE 
            WHEN v_paid_count = v_total_count THEN 'completed'
            ELSE 'active'
        END,
        updated_at = NOW()
    WHERE id = NEW.agreement_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TRIGGER: Actualizar acuerdo al pagar cuota
-- ============================================
CREATE TRIGGER trg_update_agreement_on_payment
AFTER UPDATE OF status ON credit_installments
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION update_credit_agreement_status();
