-- Script para insertar datos de prueba realistas desde alkomprar.com
-- Incluye: Categorías, Proveedores, Productos, Clientes y Empleados

-- ============================================
-- CATEGORÍAS DE PRODUCTOS
-- ============================================

INSERT INTO product_categories (name, description, parent_id) VALUES
('Celulares y Smartphones', 'Teléfonos móviles y accesorios', NULL),
('Computadores', 'Laptops, desktops y tablets', NULL),
('Electrodomésticos', 'Línea blanca y electrodomésticos', NULL),
('Televisores', 'Smart TV y pantallas', NULL),
('Audio', 'Equipos de sonido y audífonos', NULL),
('Videojuegos', 'Consolas y juegos', NULL),
('Smartwatch', 'Relojes inteligentes y bandas', NULL),
('Deportes', 'Artículos deportivos', NULL),
('Accesorios', 'Accesorios para tecnología', NULL),
('Pequeños Electrodomésticos', 'Preparación de alimentos', NULL);

-- ============================================
-- PROVEEDORES / MARCAS
-- ============================================

INSERT INTO suppliers (company_name, contact_name, tax_id, email, phone, address, city, state, country, status, supplier_code) VALUES
('Apple Colombia SAS', 'Juan Pérez', '900123456-1', 'ventas@apple.co', '3001234567', 'Calle 100 #19-54', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'APPLE-001'),
('Samsung Electronics Colombia', 'María González', '900234567-2', 'comercial@samsung.co', '3002345678', 'Av. El Dorado #68C-61', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'SAMSUNG-001'),
('Xiaomi Colombia', 'Carlos Rodríguez', '900345678-3', 'ventas@xiaomi.co', '3003456789', 'Carrera 7 #71-21', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'XIAOMI-001'),
('LG Electronics Colombia', 'Ana Martínez', '900456789-4', 'soporte@lg.com.co', '3004567890', 'Calle 26 #92-32', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'LG-001'),
('HP Colombia', 'Pedro Sánchez', '900567890-5', 'ventas@hp.com.co', '3005678901', 'Carrera 11 #93-94', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'HP-001'),
('Lenovo Colombia', 'Laura Torres', '900678901-6', 'info@lenovo.co', '3006789012', 'Calle 72 #10-07', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'LENOVO-001'),
('Motorola Colombia', 'Diego López', '900789012-7', 'ventas@motorola.co', '3007890123', 'Carrera 15 #88-42', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'MOTO-001'),
('Haceb SA', 'Sofía Ramírez', '890123456-8', 'comercial@haceb.com', '3008901234', 'Autopista Sur #43-64', 'Medellín', 'Antioquia', 'Colombia', 'active', 'HACEB-001'),
('Kalley Colombia', 'Miguel Ángel Castro', '900901234-9', 'ventas@kalley.com.co', '3009012345', 'Calle 13 #68-98', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'KALLEY-001'),
('Sony Colombia', 'Valentina Ortiz', '900012345-0', 'info@sony.com.co', '3000123456', 'Carrera 7 #32-33', 'Bogotá', 'Cundinamarca', 'Colombia', 'active', 'SONY-001');

-- ============================================
-- PRODUCTOS (10 productos reales)
-- ============================================

INSERT INTO products (name, description, product_code, barcode, category_id, supplier_id, purchase_price, sale_price, tax_rate, stock_quantity, min_stock_level, max_stock_level, unit, status) 
SELECT 
    'iPhone 15 Pro Max 256GB', 
    'Apple iPhone 15 Pro Max 256GB - Titanio Natural', 
    'IP15PM256', 
    '0194253401234', 
    (SELECT id FROM product_categories WHERE name = 'Celulares y Smartphones' LIMIT 1), 
    (SELECT id FROM suppliers WHERE company_name = 'Apple Colombia SAS' LIMIT 1), 
    5800000, 6499900, 19, 15, 5, 50, 'unidad', 'active'
UNION ALL SELECT 'Samsung Galaxy S24 Ultra 256GB', 'Samsung Galaxy S24 Ultra 256GB - Titanium Gray', 'SGS24U256', '8806095238123', (SELECT id FROM product_categories WHERE name = 'Celulares y Smartphones' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Samsung Electronics Colombia' LIMIT 1), 4500000, 5299900, 19, 20, 5, 40, 'unidad', 'active'
UNION ALL SELECT 'Xiaomi Redmi Note 13 Pro 256GB', 'Xiaomi Redmi Note 13 Pro 5G 256GB - Negro', 'XRN13P256', '6941812734567', (SELECT id FROM product_categories WHERE name = 'Celulares y Smartphones' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Xiaomi Colombia' LIMIT 1), 900000, 1199900, 19, 35, 10, 60, 'unidad', 'active'
UNION ALL SELECT 'Motorola Edge 40 Neo 256GB', 'Motorola Edge 40 Neo 256GB - Azul Viva', 'ME40N256', '840023234789', (SELECT id FROM product_categories WHERE name = 'Celulares y Smartphones' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Motorola Colombia' LIMIT 1), 1000000, 1399900, 19, 25, 8, 50, 'unidad', 'active'
UNION ALL SELECT 'Samsung Galaxy A55 5G 256GB', 'Samsung Galaxy A55 5G 256GB - Awesome Navy', 'SGA55256', '8806095456123', (SELECT id FROM product_categories WHERE name = 'Celulares y Smartphones' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Samsung Electronics Colombia' LIMIT 1), 1200000, 1599900, 19, 30, 10, 50, 'unidad', 'active'
UNION ALL SELECT 'MacBook Air M2 13" 256GB', 'Apple MacBook Air 13" Chip M2 256GB - Medianoche', 'MBAM213256', '0194253234567', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Apple Colombia SAS' LIMIT 1), 4200000, 4999900, 19, 10, 3, 25, 'unidad', 'active'
UNION ALL SELECT 'HP Pavilion 15-eg3001la', 'Portátil HP Pavilion 15.6" Intel Core i7 16GB RAM 512GB SSD', 'HPP15EG3', '196337234567', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'HP Colombia' LIMIT 1), 2800000, 3499900, 19, 15, 5, 30, 'unidad', 'active'
UNION ALL SELECT 'Lenovo IdeaPad Gaming 3', 'Portátil Gaming Lenovo 15.6" AMD Ryzen 5 16GB RAM 512GB SSD RTX 3050', 'LIG3R5', '196804345678', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Lenovo Colombia' LIMIT 1), 3000000, 3799900, 19, 12, 4, 25, 'unidad', 'active'
UNION ALL SELECT 'Samsung Smart TV 65" QLED 4K', 'Televisor Samsung 65" QLED 4K Q70C Smart TV', 'STVQ70C65', '8806095678901', (SELECT id FROM product_categories WHERE name = 'Televisores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Samsung Electronics Colombia' LIMIT 1), 3200000, 4299900, 19, 8, 3, 20, 'unidad', 'active'
UNION ALL SELECT 'LG Smart TV 55" OLED 4K', 'Televisor LG 55" OLED evo C3 4K Smart TV', 'LGOLC355', '8806098789012', (SELECT id FROM product_categories WHERE name = 'Televisores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'LG Electronics Colombia' LIMIT 1), 3800000, 4999900, 19, 6, 2, 15, 'unidad', 'active';

-- ============================================
-- CLIENTES (10 clientes: 5 naturales y 5 jurídicos)
-- ============================================

INSERT INTO customers (customer_code, customer_type, company_name, contact_name, tax_id, email, phone, mobile, address, city, state, country, postal_code, status, payment_terms, credit_limit) VALUES
-- Clientes Naturales (customer_type = 'individual')
('CLI-0001', 'individual', 'Juan Carlos Pérez Gómez', 'Juan Carlos Pérez Gómez', '1012345678', 'jcperez@email.com', '6013001234', '3101234567', 'Calle 45 #12-34 Apto 301', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'active', 30, 5000000),
('CLI-0002', 'individual', 'María Fernanda Rodríguez', 'María Fernanda Rodríguez', '52987654', 'mfrodriguez@email.com', '6013002345', '3102345678', 'Carrera 68 #25-10', 'Bogotá', 'Cundinamarca', 'Colombia', '110221', 'active', 15, 3000000),
('CLI-0003', 'individual', 'Carlos Alberto Martínez', 'Carlos Alberto Martínez', '79456123', 'cmartinez@email.com', '6043001234', '3203456789', 'Calle 10 Sur #43B-15', 'Medellín', 'Antioquia', 'Colombia', '050012', 'active', 30, 4000000),
('CLI-0004', 'individual', 'Ana María Sánchez López', 'Ana María Sánchez López', '1098765432', 'amsanchez@email.com', '6023001234', '3104567890', 'Carrera 5 #14-28', 'Cali', 'Valle del Cauca', 'Colombia', '760001', 'active', 15, 2500000),
('CLI-0005', 'individual', 'Diego Fernando Torres', 'Diego Fernando Torres', '80123456', 'dftorres@email.com', '6053001234', '3205678901', 'Calle 74 #23-45', 'Barranquilla', 'Atlántico', 'Colombia', '080001', 'active', 30, 3500000),
-- Clientes Jurídicos (customer_type = 'company')
('CLI-0011', 'company', 'Tech Solutions Colombia SAS', 'Gerente Comercial', '900123456-1', 'compras@techsolutions.co', '6013004567', '3201234567', 'Calle 100 #7-33 Of. 801', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'active', 45, 15000000),
('CLI-0012', 'company', 'Distribuidora El Éxito SA', 'Director Compras', '890234567-2', 'contabilidad@exito.com', '6043003456', '3202345678', 'Autopista Sur #45-67', 'Medellín', 'Antioquia', 'Colombia', '050015', 'active', 60, 25000000),
('CLI-0013', 'company', 'Servicios Integrales del Valle LTDA', 'Jefe de Adquisiciones', '800345678-3', 'compras@sivalle.com', '6023003456', '3203456789', 'Carrera 8 #10-45', 'Cali', 'Valle del Cauca', 'Colombia', '760020', 'active', 45, 18000000),
('CLI-0014', 'company', 'Inversiones Caribe SAS', 'Administrador', '900456789-4', 'admin@invcaribe.co', '6053002345', '3204567890', 'Calle 72 #54-32', 'Barranquilla', 'Atlántico', 'Colombia', '080002', 'active', 30, 12000000),
('CLI-0015', 'company', 'Comercializadora del Norte SA', 'Gerente General', '890567890-5', 'ventas@comnorte.com', '6073002345', '3205678901', 'Carrera 27 #35-20', 'Bucaramanga', 'Santander', 'Colombia', '680003', 'active', 45, 20000000);

-- ============================================
-- EMPLEADOS (5 empleados con todos los campos correctos)
-- ============================================
-- Agregado salary_type = 'fixed' para cumplir con el constraint

INSERT INTO employees (
    employee_code, first_name, last_name, tax_id, email, phone, 
    date_of_birth, address, city, state, country, postal_code,
    position, department, employment_type, contract_type, hire_date,
    salary, salary_type, transport_allowance, work_schedule,
    eps_name, afp_name, compensation_fund, severance_fund,
    status, contract_start_date, qr_code
) VALUES
('EMP-0001', 'Roberto', 'Mendoza Vargas', '79123456', 'rmendoza@empresa.com', '3151234567', '1985-03-15', 'Carrera 15 #85-20', 'Bogotá', 'Cundinamarca', 'Colombia', '110221', 'Gerente General', 'Gerencia', 'full_time', 'indefinite', '2020-01-15', 12000000, 'fixed', false, '8:00-17:00', 'Sura EPS', 'Protección AFP', 'Compensar', 'Porvenir', 'active', '2020-01-15', 'EMP-QR-0001'),
('EMP-0002', 'Patricia', 'Gómez Silva', '52345678', 'pgomez@empresa.com', '3152345678', '1988-07-22', 'Calle 127 #15-40 Apto 601', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'Gerente Comercial', 'Ventas', 'full_time', 'indefinite', '2020-03-01', 9000000, 'fixed', false, '8:00-17:00', 'Sanitas EPS', 'Colfondos AFP', 'Cafam', 'Colfondos', 'active', '2020-03-01', 'EMP-QR-0002'),
('EMP-0003', 'Carlos', 'Ramírez Ortiz', '1012345678', 'cramirez@empresa.com', '3003456789', '1992-11-10', 'Carrera 68 #45-30', 'Bogotá', 'Cundinamarca', 'Colombia', '110221', 'Asesor Comercial Senior', 'Ventas', 'full_time', 'indefinite', '2021-02-15', 3500000, 'fixed', true, '8:00-17:00', 'Compensar EPS', 'Porvenir AFP', 'Compensar', 'Protección', 'active', '2021-02-15', 'EMP-QR-0003'),
('EMP-0004', 'Laura', 'Martínez Pérez', '1023456789', 'lmartinez@empresa.com', '3004567890', '1995-05-18', 'Calle 140 #9-20 Apto 302', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'Asesor Comercial', 'Ventas', 'full_time', 'indefinite', '2022-06-01', 2800000, 'fixed', true, '8:00-17:00', 'Sura EPS', 'Protección AFP', 'Colsubsidio', 'Porvenir', 'active', '2022-06-01', 'EMP-QR-0004'),
('EMP-0005', 'Diana', 'Rojas Castro', '52234567', 'drojas@empresa.com', '3006789012', '1987-12-08', 'Calle 72 #10-30 Apto 501', 'Bogotá', 'Cundinamarca', 'Colombia', '110221', 'Contador Público', 'Contabilidad', 'full_time', 'indefinite', '2020-05-01', 4500000, 'fixed', false, '8:00-17:00', 'Compensar EPS', 'Protección AFP', 'Compensar', 'Protección', 'active', '2020-05-01', 'EMP-QR-0005');
