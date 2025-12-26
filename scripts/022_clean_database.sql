-- Script para limpiar productos, proveedores y categorías existentes
-- ADVERTENCIA: Este script eliminará TODOS los datos de productos, categorías y proveedores

-- Deshabilitar temporalmente las verificaciones de llaves foráneas
SET session_replication_role = 'replica';

-- Limpiar movimientos de inventario
DELETE FROM inventory_movements;

-- Limpiar items de ventas
DELETE FROM sales_invoice_items;
DELETE FROM quote_items;
DELETE FROM purchase_order_items;
DELETE FROM credit_note_items;

-- Limpiar productos
DELETE FROM products;

-- Limpiar categorías (incluye subcategorías)
DELETE FROM product_categories;

-- Limpiar proveedores
DELETE FROM suppliers;

-- Rehabilitar las verificaciones de llaves foráneas
SET session_replication_role = 'origin';

-- Mensaje de confirmación
SELECT 'Base de datos limpiada exitosamente' as status;
