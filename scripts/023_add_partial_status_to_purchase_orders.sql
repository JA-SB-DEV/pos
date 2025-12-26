-- Migración: Añadir estado 'partial' a purchase_orders para recepciones parciales
-- Fecha: 2025
-- Descripción: Permite que las órdenes de compra tengan un estado intermedio 
-- cuando se han recibido algunos productos pero no todos

-- Este script ya fue ejecutado directamente en la base de datos
-- Se documenta aquí para referencia y para nuevas instalaciones

-- Eliminar el constraint existente
ALTER TABLE purchase_orders DROP CONSTRAINT IF EXISTS purchase_orders_status_check;

-- Crear nuevo constraint con el valor 'partial' incluido
-- Estados permitidos:
--   - draft: Borrador, orden no enviada
--   - sent: Enviada al proveedor
--   - partial: Recepción parcial (algunos productos recibidos)
--   - received: Completamente recibida
--   - cancelled: Cancelada
ALTER TABLE purchase_orders ADD CONSTRAINT purchase_orders_status_check 
CHECK (status IN ('draft', 'sent', 'partial', 'received', 'cancelled'));
