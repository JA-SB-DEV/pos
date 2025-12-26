-- Crear tabla de notificaciones
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('invoice_due', 'low_stock', 'payment_reminder', 'info', 'warning', 'success')),
    reference_type TEXT, -- 'invoice', 'product', 'payment', etc
    reference_id UUID,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

-- Habilitar RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can view own notifications"
    ON public.notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
    ON public.notifications FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
    ON public.notifications FOR INSERT
    WITH CHECK (true);

-- Función para generar notificaciones de facturas por vencer
CREATE OR REPLACE FUNCTION generate_invoice_due_notifications()
RETURNS void AS $$
BEGIN
    -- Notificaciones para facturas que vencen en 3 días o menos
    INSERT INTO public.notifications (user_id, title, message, type, reference_type, reference_id)
    SELECT 
        si.created_by as user_id,
        'Factura por vencer' as title,
        'La factura ' || si.invoice_number || ' vence el ' || si.due_date::text as message,
        'invoice_due' as type,
        'invoice' as reference_type,
        si.id as reference_id
    FROM public.sales_invoices si
    WHERE si.payment_status != 'Pagada'
        AND si.due_date <= CURRENT_DATE + INTERVAL '3 days'
        AND si.due_date >= CURRENT_DATE
        AND NOT EXISTS (
            SELECT 1 FROM public.notifications n
            WHERE n.reference_id = si.id
                AND n.type = 'invoice_due'
                AND n.created_at::date = CURRENT_DATE
        );

    -- Notificaciones para facturas vencidas
    INSERT INTO public.notifications (user_id, title, message, type, reference_type, reference_id)
    SELECT 
        si.created_by as user_id,
        'Factura vencida' as title,
        'La factura ' || si.invoice_number || ' está vencida desde el ' || si.due_date::text as message,
        'warning' as type,
        'invoice' as reference_type,
        si.id as reference_id
    FROM public.sales_invoices si
    WHERE si.payment_status != 'Pagada'
        AND si.due_date < CURRENT_DATE
        AND NOT EXISTS (
            SELECT 1 FROM public.notifications n
            WHERE n.reference_id = si.id
                AND n.type = 'warning'
                AND n.created_at::date = CURRENT_DATE
        );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para generar notificaciones de stock bajo
CREATE OR REPLACE FUNCTION generate_low_stock_notifications()
RETURNS void AS $$
BEGIN
    INSERT INTO public.notifications (user_id, title, message, type, reference_type, reference_id)
    SELECT 
        p.created_by as user_id,
        'Stock bajo' as title,
        'El producto "' || p.name || '" tiene stock bajo (' || p.stock_quantity || ' unidades)' as message,
        'low_stock' as type,
        'product' as reference_type,
        p.id as reference_id
    FROM public.products p
    WHERE p.stock_quantity <= p.min_stock_level
        AND p.status = 'Activo'
        AND NOT EXISTS (
            SELECT 1 FROM public.notifications n
            WHERE n.reference_id = p.id
                AND n.type = 'low_stock'
                AND n.created_at::date = CURRENT_DATE
        );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para generar notificaciones de pagos pendientes
CREATE OR REPLACE FUNCTION generate_payment_reminder_notifications()
RETURNS void AS $$
BEGIN
    INSERT INTO public.notifications (user_id, title, message, type, reference_type, reference_id)
    SELECT 
        po.created_by as user_id,
        'Pago pendiente' as title,
        'La orden de compra ' || po.order_number || ' tiene un saldo pendiente de $' || (po.total_amount - COALESCE(po.paid_amount, 0))::text as message,
        'payment_reminder' as type,
        'purchase' as reference_type,
        po.id as reference_id
    FROM public.purchase_orders po
    WHERE po.payment_status = 'Pendiente'
        AND (po.total_amount - COALESCE(po.paid_amount, 0)) > 0
        AND NOT EXISTS (
            SELECT 1 FROM public.notifications n
            WHERE n.reference_id = po.id
                AND n.type = 'payment_reminder'
                AND n.created_at::date = CURRENT_DATE
        );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para generar notificación cuando el stock llega al nivel mínimo
CREATE OR REPLACE FUNCTION notify_low_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.stock_quantity <= NEW.min_stock_level AND 
       (OLD.stock_quantity IS NULL OR OLD.stock_quantity > NEW.min_stock_level) THEN
        INSERT INTO public.notifications (user_id, title, message, type, reference_type, reference_id)
        VALUES (
            NEW.created_by,
            'Stock bajo',
            'El producto "' || NEW.name || '" ha alcanzado el nivel mínimo de stock (' || NEW.stock_quantity || ' unidades)',
            'low_stock',
            'product',
            NEW.id
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_low_stock
    AFTER UPDATE ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION notify_low_stock();

-- Mostrar resumen
SELECT 'Sistema de notificaciones creado exitosamente' as status;
SELECT COUNT(*) as total_notifications FROM public.notifications;
