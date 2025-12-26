-- =================================================================
-- SCRIPT COMPLETO DE DATOS DE PRUEBA - ALKOMPRAR
-- Incluye: Categorías, Proveedores, 100 Productos y Clientes
-- =================================================================

-- Limpiar datos existentes (CUIDADO: Solo en ambiente de desarrollo/prueba)
-- TRUNCATE TABLE products, product_categories, suppliers, customers CASCADE;

-- =================================================================
-- PARTE 1: CATEGORÍAS DE PRODUCTOS
-- =================================================================

-- Categorías principales
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
('11111111-1111-1111-1111-111111111101'::uuid, 'Celulares y Smartphones', 'Dispositivos móviles inteligentes', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111102'::uuid, 'Computadores y Tablets', 'Equipos de cómputo y tabletas', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111103'::uuid, 'Electrodomésticos', 'Electrodomésticos para el hogar', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111104'::uuid, 'Televisores', 'Televisores y Smart TVs', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111105'::uuid, 'Audio y Wearables', 'Audífonos, parlantes, smartwatches', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111106'::uuid, 'Videojuegos y Deportes', 'Consolas, accesorios gaming y deportes', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111107'::uuid, 'Hogar y Muebles', 'Muebles y decoración', NULL, NOW(), NOW()),
('11111111-1111-1111-1111-111111111108'::uuid, 'Belleza y Cuidado Personal', 'Productos de belleza y cuidado', NULL, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- Subcategorías de Celulares
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
('22222222-2222-2222-2222-222222222201'::uuid, 'Smartphones', 'Teléfonos inteligentes de todas las marcas', '11111111-1111-1111-1111-111111111101'::uuid, NOW(), NOW()),
('22222222-2222-2222-2222-222222222202'::uuid, 'Accesorios Celulares', 'Cargadores, estuches, protectores', '11111111-1111-1111-1111-111111111101'::uuid, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- Subcategorías de Computadores
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
('22222222-2222-2222-2222-222222222203'::uuid, 'Laptops', 'Computadores portátiles', '11111111-1111-1111-1111-111111111102'::uuid, NOW(), NOW()),
('22222222-2222-2222-2222-222222222204'::uuid, 'Tablets', 'Tabletas digitales', '11111111-1111-1111-1111-111111111102'::uuid, NOW(), NOW()),
('22222222-2222-2222-2222-222222222205'::uuid, 'Accesorios Computadores', 'Mouse, teclados, monitores', '11111111-1111-1111-1111-111111111102'::uuid, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- Subcategorías de Electrodomésticos
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
('22222222-2222-2222-2222-222222222206'::uuid, 'Línea Blanca', 'Neveras, lavadoras, secadoras', '11111111-1111-1111-1111-111111111103'::uuid, NOW(), NOW()),
('22222222-2222-2222-2222-222222222207'::uuid, 'Pequeños Electrodomésticos', 'Licuadoras, batidoras, cafeteras', '11111111-1111-1111-1111-111111111103'::uuid, NOW(), NOW()),
('22222222-2222-2222-2222-222222222208'::uuid, 'Climatización', 'Aires acondicionados, ventiladores', '11111111-1111-1111-1111-111111111103'::uuid, NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- =================================================================
-- PARTE 2: PROVEEDORES REALES DE COLOMBIA
-- =================================================================

INSERT INTO suppliers (id, supplier_code, company_name, contact_name, email, phone, address, city, country, tax_id, payment_terms, status, notes, created_at, updated_at) VALUES
('33333333-3333-3333-3333-333333333301'::uuid, 'PROV-001', 'Samsung Colombia S.A.', 'Carlos Mendez', 'comercial@samsung.com.co', '+57 1 3001234567', 'Calle 100 #19-61', 'Bogotá', 'Colombia', '900123456-1', 30, 'active', 'Proveedor oficial Samsung', NOW(), NOW()),
('33333333-3333-3333-3333-333333333302'::uuid, 'PROV-002', 'LG Electronics Colombia', 'Maria Rodriguez', 'ventas@lg.com.co', '+57 1 3007654321', 'Carrera 7 #71-21', 'Bogotá', 'Colombia', '900234567-2', 30, 'active', 'Distribuidor autorizado LG', NOW(), NOW()),
('33333333-3333-3333-3333-333333333303'::uuid, 'PROV-003', 'Apple Colombia', 'Ana Martinez', 'comercial@apple.com.co', '+57 1 3009876543', 'Calle 26 #92-32', 'Bogotá', 'Colombia', '900345678-3', 45, 'active', 'Distribuidor Apple Premium', NOW(), NOW()),
('33333333-3333-3333-3333-333333333304'::uuid, 'PROV-004', 'Xiaomi Colombia', 'Diego Silva', 'ventas@xiaomi.com.co', '+57 1 3008887766', 'Calle 72 #10-34', 'Bogotá', 'Colombia', '900456789-4', 30, 'active', 'Xiaomi Oficial', NOW(), NOW()),
('33333333-3333-3333-3333-333333333305'::uuid, 'PROV-005', 'Motorola Colombia', 'Laura Diaz', 'comercial@motorola.com.co', '+57 1 3005554433', 'Calle 113 #7-21', 'Bogotá', 'Colombia', '900567890-5', 30, 'active', 'Motorola Authorized Partner', NOW(), NOW()),
('33333333-3333-3333-3333-333333333306'::uuid, 'PROV-006', 'HP Colombia', 'Juan Torres', 'ventas@hp.com.co', '+57 1 3004445566', 'Carrera 9 #99-07', 'Bogotá', 'Colombia', '900678901-6', 45, 'active', 'HP Business Partner', NOW(), NOW()),
('33333333-3333-3333-3333-333333333307'::uuid, 'PROV-007', 'Lenovo Colombia', 'Sofia Lopez', 'comercial@lenovo.com.co', '+57 1 3006665544', 'Autopista Norte Km 18', 'Bogotá', 'Colombia', '900789012-7', 30, 'active', 'Lenovo Partner', NOW(), NOW()),
('33333333-3333-3333-3333-333333333308'::uuid, 'PROV-008', 'Sony Colombia', 'Pedro Gomez', 'ventas@sony.com.co', '+57 4 4445566', 'Carrera 50 #12-34', 'Medellín', 'Colombia', '890890123-8', 30, 'active', 'Sony Official Store', NOW(), NOW()),
('33333333-3333-3333-3333-333333333309'::uuid, 'PROV-009', 'Whirlpool Colombia', 'Ricardo Castro', 'comercial@whirlpool.com.co', '+57 4 4447788', 'Autopista Sur #45-88', 'Medellín', 'Colombia', '890901234-9', 45, 'active', 'Whirlpool Distribuidor', NOW(), NOW()),
('33333333-3333-3333-3333-333333333310'::uuid, 'PROV-010', 'Haceb S.A.', 'Carmen Ruiz', 'ventas@haceb.com', '+57 2 6663322', 'Carrera 100 #15-90', 'Medellín', 'Colombia', '890012345-0', 30, 'active', 'Haceb Fabricante Nacional', NOW(), NOW()),
('33333333-3333-3333-3333-333333333311'::uuid, 'PROV-011', 'Kalley', 'Andres Parra', 'comercial@kalley.com.co', '+57 2 6667788', 'Calle 23 #70-90', 'Cali', 'Colombia', '890123456-1', 30, 'active', 'Kalley Tiendas', NOW(), NOW()),
('33333333-3333-3333-3333-333333333312'::uuid, 'PROV-012', 'Asus Colombia', 'Claudia Moreno', 'ventas@asus.com.co', '+57 1 3007776655', 'Calle 85 #15-22', 'Bogotá', 'Colombia', '900234567-2', 30, 'active', 'Asus Distribuidor', NOW(), NOW())
ON CONFLICT (id) DO UPDATE SET company_name = EXCLUDED.company_name, supplier_code = EXCLUDED.supplier_code;

-- =================================================================
-- PARTE 3: 100 PRODUCTOS CON PRECIOS REALES DE ALKOMPRAR
-- =================================================================

INSERT INTO products (id, name, product_code, barcode, description, sale_price, purchase_price, sale_price_currency, purchase_price_currency, stock_quantity, min_stock_level, max_stock_level, category_id, supplier_id, unit, tax_rate, status, created_at, updated_at) VALUES
-- SMARTPHONES (20 productos)
('44444444-4444-4444-4444-444444440001'::uuid, 'Samsung Galaxy S23 Ultra 256GB Negro', 'CEL-SAM-001', '8806094936094', 'Samsung Galaxy S23 Ultra 256GB 12GB RAM 200MP Negro', 4999000, 3899000, 'COP', 'COP', 15, 5, 30, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440002'::uuid, 'iPhone 14 128GB Medianoche', 'CEL-APP-001', '194252706381', 'Apple iPhone 14 128GB Medianoche', 3799000, 2999000, 'COP', 'COP', 20, 8, 40, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440003'::uuid, 'Xiaomi Redmi Note 12 Pro 256GB', 'CEL-XIA-001', '6941812734308', 'Xiaomi Redmi Note 12 Pro 8GB RAM 256GB Azul', 1299000, 999000, 'COP', 'COP', 35, 15, 70, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440004'::uuid, 'Samsung Galaxy A54 5G 128GB', 'CEL-SAM-002', '8806094856989', 'Samsung Galaxy A54 5G 128GB 8GB RAM Violeta', 1599000, 1219000, 'COP', 'COP', 30, 12, 60, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440005'::uuid, 'Motorola Edge 40 256GB', 'CEL-MOT-001', '840023238369', 'Motorola Edge 40 8GB RAM 256GB Negro Eclipse', 1899000, 1449000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333305'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440006'::uuid, 'iPhone 13 256GB Azul', 'CEL-APP-002', '194252568606', 'Apple iPhone 13 256GB Azul', 3299000, 2599000, 'COP', 'COP', 15, 6, 30, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440007'::uuid, 'Xiaomi 13 Lite 256GB Negro', 'CEL-XIA-002', '6941812744321', 'Xiaomi 13 Lite 256GB 8GB RAM Negro', 1799000, 1379000, 'COP', 'COP', 22, 10, 45, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440008'::uuid, 'Samsung Galaxy Z Flip5 256GB', 'CEL-SAM-003', '8806094896893', 'Samsung Galaxy Z Flip5 256GB Lavanda', 3999000, 3199000, 'COP', 'COP', 10, 4, 20, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440009'::uuid, 'Motorola Moto G73 5G 256GB', 'CEL-MOT-002', '840023233487', 'Motorola Moto G73 5G 8GB RAM 256GB Azul', 1099000, 839000, 'COP', 'COP', 40, 15, 80, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333305'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440010'::uuid, 'Xiaomi Redmi 12 128GB Azul', 'CEL-XIA-003', '6941812765234', 'Xiaomi Redmi 12 128GB 4GB RAM Azul Cielo', 599000, 459000, 'COP', 'COP', 50, 20, 100, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440011'::uuid, 'Samsung Galaxy A34 5G 128GB', 'CEL-SAM-004', '8806094823967', 'Samsung Galaxy A34 5G 128GB 6GB RAM Grafito', 1199000, 919000, 'COP', 'COP', 35, 15, 70, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440012'::uuid, 'iPhone SE 64GB (PRODUCT)RED', 'CEL-APP-003', '194252711194', 'Apple iPhone SE 64GB (PRODUCT)RED', 1899000, 1449000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440013'::uuid, 'Xiaomi Poco X5 Pro 256GB', 'CEL-XIA-004', '6941812756789', 'Xiaomi Poco X5 Pro 256GB 8GB RAM Amarillo', 1099000, 839000, 'COP', 'COP', 30, 12, 60, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440014'::uuid, 'Motorola Moto E13 64GB', 'CEL-MOT-003', '840023234591', 'Motorola Moto E13 64GB 2GB RAM Azul Cósmico', 399000, 299000, 'COP', 'COP', 45, 20, 90, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333305'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440015'::uuid, 'Samsung Galaxy A14 5G 128GB', 'CEL-SAM-005', '8806094796878', 'Samsung Galaxy A14 5G 128GB 4GB RAM Verde', 799000, 619000, 'COP', 'COP', 40, 15, 80, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440016'::uuid, 'iPhone 14 Pro Max 256GB', 'CEL-APP-004', '194253407089', 'Apple iPhone 14 Pro Max 256GB Morado Oscuro', 5499000, 4399000, 'COP', 'COP', 8, 3, 15, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440017'::uuid, 'Samsung Galaxy S23 FE 128GB', 'CEL-SAM-006', '8806094923489', 'Samsung Galaxy S23 FE 128GB 8GB RAM Negro Grafito', 2299000, 1799000, 'COP', 'COP', 18, 8, 35, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440018'::uuid, 'Xiaomi 13T 256GB Negro', 'CEL-XIA-005', '6941812789234', 'Xiaomi 13T 256GB 8GB RAM 5G Negro Medianoche', 2299000, 1799000, 'COP', 'COP', 15, 6, 30, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440019'::uuid, 'Motorola Edge 30 Fusion 128GB', 'CEL-MOT-004', '840023235789', 'Motorola Edge 30 Fusion 8GB RAM 128GB Azul Solar', 1499000, 1149000, 'COP', 'COP', 20, 8, 40, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333305'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440020'::uuid, 'Samsung Galaxy A04s 64GB', 'CEL-SAM-007', '8806094721234', 'Samsung Galaxy A04s 64GB 4GB RAM Negro', 549000, 419000, 'COP', 'COP', 45, 20, 90, '22222222-2222-2222-2222-222222222201'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),

-- COMPUTADORES Y TABLETS (20 productos)
('44444444-4444-4444-4444-444444440021'::uuid, 'Laptop HP 15.6" Core i5 8GB 512GB SSD', 'COM-HP-001', '195161160558', 'Laptop HP 15.6" Intel Core i5 8GB RAM 512GB SSD', 2299000, 1759000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440022'::uuid, 'Laptop Lenovo IdeaPad 14" Ryzen 5', 'COM-LEN-001', '198153089345', 'Lenovo IdeaPad 14" AMD Ryzen 5 8GB RAM 256GB SSD', 1899000, 1449000, 'COP', 'COP', 30, 12, 60, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333307'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440023'::uuid, 'MacBook Air 13" M2 256GB', 'COM-APP-001', '194253080927', 'Apple MacBook Air 13" Chip M2 8GB 256GB Gris Espacial', 5299000, 4199000, 'COP', 'COP', 12, 5, 25, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440024'::uuid, 'Laptop HP Pavilion 15.6" Core i7', 'COM-HP-002', '195161172346', 'HP Pavilion Core i7 16GB RAM 512GB SSD NVIDIA GTX', 3499000, 2669000, 'COP', 'COP', 18, 8, 35, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440025'::uuid, 'Laptop Asus VivoBook 14" Core i5', 'COM-ASU-001', '4711387151234', 'Asus VivoBook 14" Core i5 8GB RAM 512GB SSD', 2099000, 1599000, 'COP', 'COP', 22, 10, 45, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333312'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440026'::uuid, 'Laptop Lenovo ThinkPad E14 Core i5', 'COM-LEN-002', '198153109234', 'Lenovo ThinkPad E14 Core i5 16GB RAM 512GB SSD', 3199000, 2439000, 'COP', 'COP', 15, 6, 30, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333307'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440027'::uuid, 'Laptop HP 14" Celeron 4GB 128GB', 'COM-HP-003', '195161147892', 'HP 14" Intel Celeron 4GB RAM 128GB SSD', 1299000, 989000, 'COP', 'COP', 35, 15, 70, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440028'::uuid, 'MacBook Pro 14" M3 Pro 512GB', 'COM-APP-002', '195949124567', 'Apple MacBook Pro 14" Chip M3 Pro 18GB 512GB Negro Espacial', 8999000, 7199000, 'COP', 'COP', 6, 2, 12, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440029'::uuid, 'Laptop Lenovo Legion 15.6" Gaming', 'COM-LEN-003', '198153178945', 'Lenovo Legion Core i7 16GB RAM 1TB SSD RTX 3060', 5499000, 4199000, 'COP', 'COP', 10, 4, 20, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333307'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440030'::uuid, 'Laptop Asus ROG Strix 15.6" Gaming', 'COM-ASU-002', '4711387189234', 'Asus ROG Strix Ryzen 9 16GB RAM 1TB SSD RTX 4060', 6299000, 4899000, 'COP', 'COP', 8, 3, 15, '22222222-2222-2222-2222-222222222203'::uuid, '33333333-3333-3333-3333-333333333312'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440031'::uuid, 'iPad 10.2" 64GB WiFi', 'TAB-APP-001', '194252568323', 'Apple iPad 10.2" 64GB WiFi Gris Espacial', 1599000, 1219000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222204'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440032'::uuid, 'Samsung Galaxy Tab S8 11" 128GB', 'TAB-SAM-001', '8806094123456', 'Samsung Galaxy Tab S8 11" 128GB WiFi con S Pen', 1999000, 1529000, 'COP', 'COP', 20, 8, 40, '22222222-2222-2222-2222-222222222204'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440033'::uuid, 'Xiaomi Pad 6 128GB', 'TAB-XIA-001', '6941812723456', 'Xiaomi Pad 6 128GB 6GB RAM 11" Negro', 1299000, 989000, 'COP', 'COP', 18, 8, 35, '22222222-2222-2222-2222-222222222204'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440034'::uuid, 'Monitor Samsung 24" Full HD', 'ACC-SAM-001', '8806094178934', 'Monitor Samsung 24" LED Full HD con FreeSync', 449000, 349000, 'COP', 'COP', 40, 15, 80, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440035'::uuid, 'Monitor LG 27" UltraWide Full HD', 'ACC-LG-001', '8806098179234', 'LG UltraWide 27" IPS Full HD 75Hz', 799000, 619000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440036'::uuid, 'Teclado Logitech K380 Bluetooth', 'ACC-LOG-001', '097855143456', 'Teclado Logitech K380 Bluetooth Multi-Dispositivo', 149000, 119000, 'COP', 'COP', 50, 20, 100, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440037'::uuid, 'Mouse Logitech MX Master 3S', 'ACC-LOG-002', '097855156789', 'Mouse Logitech MX Master 3S Inalámbrico', 379000, 289000, 'COP', 'COP', 35, 15, 70, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440038'::uuid, 'Webcam Logitech C920 Full HD', 'ACC-LOG-003', '097855145678', 'Cámara Web Logitech C920 Full HD 1080p', 259000, 199000, 'COP', 'COP', 30, 12, 60, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440039'::uuid, 'Disco Duro Externo 2TB USB 3.0', 'ACC-HP-001', '195161148923', 'Disco Duro Externo HP 2TB USB 3.0 Negro', 299000, 229000, 'COP', 'COP', 40, 15, 80, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333306'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440040'::uuid, 'Mochila Lenovo Gaming 17"', 'ACC-LEN-001', '195235178945', 'Mochila Lenovo Gaming para Laptop 17" Negra', 149000, 119000, 'COP', 'COP', 45, 20, 90, '22222222-2222-2222-2222-222222222205'::uuid, '33333333-3333-3333-3333-333333333307'::uuid, 'unidad', 19, 'active', NOW(), NOW()),

-- TELEVISORES (15 productos)
('44444444-4444-4444-4444-444444440041'::uuid, 'Smart TV Samsung 55" Crystal UHD', 'TV-SAM-001', '8806094267890', 'Smart TV Samsung 55" Crystal UHD 4K con TizenOS', 2499000, 1899000, 'COP', 'COP', 15, 5, 30, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440042'::uuid, 'Smart TV LG 65" OLED evo', 'TV-LG-001', '8806098356789', 'Smart TV LG OLED 65" evo con Dolby Vision y webOS', 4999000, 3799000, 'COP', 'COP', 8, 3, 15, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440043'::uuid, 'Smart TV Samsung 43" Full HD', 'TV-SAM-002', '8806094245678', 'Smart TV Samsung 43" Full HD con HDR', 1299000, 989000, 'COP', 'COP', 25, 10, 50, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440044'::uuid, 'Smart TV Sony 50" 4K Bravia', 'TV-SON-001', '4548736134567', 'Smart TV Sony Bravia 50" 4K HDR con Google TV', 2199000, 1679000, 'COP', 'COP', 12, 5, 25, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440045'::uuid, 'Smart TV LG 55" NanoCell 4K', 'TV-LG-002', '8806098378945', 'Smart TV LG NanoCell 55" 4K con AI ThinQ', 2799000, 2129000, 'COP', 'COP', 10, 5, 20, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440046'::uuid, 'Smart TV Samsung 75" QLED 4K', 'TV-SAM-003', '8806094289234', 'Smart TV Samsung QLED 75" 4K con Quantum HDR', 5999000, 4569000, 'COP', 'COP', 5, 2, 10, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440047'::uuid, 'Smart TV Kalley 32" HD', 'TV-KAL-001', '7702155356789', 'Smart TV Kalley 32" HD Ready con USB', 599000, 459000, 'COP', 'COP', 45, 20, 90, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440048'::uuid, 'Smart TV Sony 65" 4K X90L', 'TV-SON-002', '4548736189456', 'Smart TV Sony Bravia XR X90L 65" 4K', 4499000, 3429000, 'COP', 'COP', 7, 3, 15, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440049'::uuid, 'Smart TV LG 43" UHD 4K', 'TV-LG-003', '8806098323456', 'Smart TV LG UHD 43" 4K con Active HDR', 1699000, 1299000, 'COP', 'COP', 18, 8, 35, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440050'::uuid, 'Smart TV Samsung 85" Neo QLED', 'TV-SAM-004', '8806094312345', 'Smart TV Samsung Neo QLED 85" 8K', 9999000, 7629000, 'COP', 'COP', 3, 1, 5, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440051'::uuid, 'Smart TV LG 50" UHD 4K', 'TV-LG-004', '8806098289456', 'Smart TV LG UHD 50" 4K con ThinQ AI', 1899000, 1449000, 'COP', 'COP', 20, 8, 40, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440052'::uuid, 'Smart TV Samsung 70" Crystal UHD', 'TV-SAM-005', '8806094356789', 'Smart TV Samsung Crystal UHD 70" 4K', 3299000, 2519000, 'COP', 'COP', 10, 4, 20, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440053'::uuid, 'Smart TV Sony 55" 4K Bravia 3', 'TV-SON-003', '4548736198765', 'Smart TV Sony Bravia 3 55" 4K HDR', 2699000, 2059000, 'COP', 'COP', 15, 6, 30, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440054'::uuid, 'Smart TV Kalley 50" UHD 4K', 'TV-KAL-002', '7702155389234', 'Smart TV Kalley 50" UHD 4K con Android TV', 1399000, 1069000, 'COP', 'COP', 25, 10, 50, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440055'::uuid, 'Smart TV LG 77" OLED evo G3', 'TV-LG-005', '8806098401234', 'Smart TV LG OLED evo 77" G3 4K con Dolby Atmos', 8999000, 6899000, 'COP', 'COP', 4, 1, 8, '11111111-1111-1111-1111-111111111104'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),

-- ELECTRODOMÉSTICOS (20 productos)
('44444444-4444-4444-4444-444444440056'::uuid, 'Nevera Samsung French Door 28 pies', 'ELE-SAM-001', '8806094523456', 'Nevera Samsung French Door 28p Twin Cooling Plus Inox', 4299000, 3279000, 'COP', 'COP', 8, 3, 15, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440057'::uuid, 'Nevera LG Side by Side 26 pies', 'ELE-LG-001', '8806098567890', 'Nevera LG Side by Side 26p Inverter No Frost Acero', 3799000, 2899000, 'COP', 'COP', 10, 4, 20, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440058'::uuid, 'Lavadora LG 22 Kg Carga Superior', 'ELE-LG-002', '8806098489234', 'Lavadora LG 22Kg Carga Superior Inverter TurboDrum', 1899000, 1449000, 'COP', 'COP', 15, 6, 30, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440059'::uuid, 'Lavadora Samsung 20 Kg Frontal', 'ELE-SAM-002', '8806094445678', 'Lavadora Samsung EcoBubble 20Kg Frontal con AI Control', 2599000, 1979000, 'COP', 'COP', 12, 5, 25, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440060'::uuid, 'Secadora Whirlpool 18 Kg Gas', 'ELE-WHI-001', '883049589234', 'Secadora Whirlpool 18Kg a Gas Blanca', 1599000, 1219000, 'COP', 'COP', 10, 4, 20, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333309'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440061'::uuid, 'Nevera Haceb 14 pies No Frost', 'ELE-HAC-001', '7702430178934', 'Nevera Haceb 14p No Frost 2 Puertas Gris', 1699000, 1299000, 'COP', 'COP', 18, 8, 35, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440062'::uuid, 'Lavaplatos Whirlpool 14 Servicios', 'ELE-WHI-002', '883049612345', 'Lavavajillas Whirlpool 14 Servicios Inox', 2299000, 1759000, 'COP', 'COP', 8, 3, 15, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333309'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440063'::uuid, 'Microondas Samsung 1.4 pies Negro', 'ELE-SAM-003', '8806094389456', 'Microondas Samsung 1.4p 40L con Grill Negro', 599000, 459000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440064'::uuid, 'Licuadora Oster Reversible 1200W', 'ELE-OST-001', '034264512345', 'Licuadora Oster Reversible 3 Velocidades 1200W', 279000, 219000, 'COP', 'COP', 35, 15, 70, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440065'::uuid, 'Nevera Kalley 3.2 pies', 'ELE-KAL-001', '7702155423456', 'Minibar Kalley 3.2p Compacta Negra', 499000, 379000, 'COP', 'COP', 30, 12, 60, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440066'::uuid, 'Cafetera Oster Prima Latte 19 Bares', 'ELE-OST-002', '034264578945', 'Cafetera Espresso Oster Prima Latte 19 Bares', 699000, 529000, 'COP', 'COP', 20, 8, 40, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440067'::uuid, 'Freidora de Aire Haceb 5.5L', 'ELE-HAC-002', '7702430267890', 'Freidora de Aire Haceb 5.5L 1800W Negra', 399000, 299000, 'COP', 'COP', 40, 15, 80, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440068'::uuid, 'Batidora Oster 12 Velocidades', 'ELE-OST-003', '034264534567', 'Batidora Oster Planetaria 12 Velocidades 4.5L', 499000, 379000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440069'::uuid, 'Nevera Samsung Top Mount 18 pies', 'ELE-SAM-004', '8806094378456', 'Nevera Samsung Top Mount 18p No Frost Platino', 2299000, 1759000, 'COP', 'COP', 12, 5, 25, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440070'::uuid, 'Lavadora Haceb 15 Kg Digital', 'ELE-HAC-003', '7702430189456', 'Lavadora Haceb 15Kg Digital Carga Superior', 1499000, 1149000, 'COP', 'COP', 15, 6, 30, '22222222-2222-2222-2222-222222222206'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440071'::uuid, 'Ventilador de Torre Kalley Digital', 'ELE-KAL-002', '7702155456789', 'Ventilador Torre Kalley 42" Digital con Control Remoto', 299000, 229000, 'COP', 'COP', 30, 12, 60, '22222222-2222-2222-2222-222222222208'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440072'::uuid, 'Estufa Haceb 4 Puestos Vidrio', 'ELE-HAC-004', '7702430234567', 'Estufa Haceb 4 Puestos Tope Vidrio Templado Gas', 899000, 689000, 'COP', 'COP', 18, 8, 35, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440073'::uuid, 'Plancha Oster Vapor Vertical', 'ELE-OST-004', '034264589234', 'Plancha Vapor Oster Vertical 1800W', 199000, 159000, 'COP', 'COP', 35, 15, 70, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440074'::uuid, 'Horno Eléctrico Haceb 42L', 'ELE-HAC-005', '7702430245678', 'Horno Eléctrico Haceb 42L Negro', 349000, 269000, 'COP', 'COP', 20, 8, 40, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440075'::uuid, 'Aspiradora Oster 2000W Sin Bolsa', 'ELE-OST-005', '034264598765', 'Aspiradora Oster Ciclon 2000W Sin Bolsa', 449000, 349000, 'COP', 'COP', 25, 10, 50, '22222222-2222-2222-2222-222222222207'::uuid, '33333333-3333-3333-3333-333333333310'::uuid, 'unidad', 19, 'active', NOW(), NOW()),

-- AUDIO Y WEARABLES (15 productos)
('44444444-4444-4444-4444-444444440076'::uuid, 'Audífonos Sony WH-1000XM5 Bluetooth', 'AUD-SON-001', '4548736134589', 'Audífonos Sony WH-1000XM5 Bluetooth con Cancelación de Ruido', 1399000, 1069000, 'COP', 'COP', 25, 10, 50, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440077'::uuid, 'AirPods Pro 2da Gen con MagSafe', 'AUD-APP-001', '194253407119', 'Apple AirPods Pro 2da Generación con MagSafe', 1099000, 839000, 'COP', 'COP', 30, 12, 60, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440078'::uuid, 'Audífonos Samsung Galaxy Buds2 Pro', 'AUD-SAM-001', '8806094712345', 'Samsung Galaxy Buds2 Pro con ANC Violeta', 699000, 539000, 'COP', 'COP', 35, 15, 70, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440079'::uuid, 'Audífonos Xiaomi Redmi Buds 5', 'AUD-XIA-001', '6941812744321', 'Xiaomi Redmi Buds 5 Inalámbricos Bluetooth Negro', 179900, 139900, 'COP', 'COP', 45, 20, 90, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440080'::uuid, 'Parlante JBL Flip 6 Bluetooth', 'AUD-JBL-001', '050036378123', 'Parlante JBL Flip 6 Bluetooth Resistente al Agua', 549000, 419000, 'COP', 'COP', 30, 12, 60, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440081'::uuid, 'Parlante Sony SRS-XB13 Extra Bass', 'AUD-SON-002', '4548736124567', 'Parlante Sony SRS-XB13 Extra Bass Bluetooth Azul', 179000, 139000, 'COP', 'COP', 40, 15, 80, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440082'::uuid, 'Smartwatch Samsung Galaxy Watch6 40mm', 'WEA-SAM-001', '8806094923456', 'Samsung Galaxy Watch6 40mm BT Negro', 1299000, 989000, 'COP', 'COP', 20, 8, 40, '11111111-1111-1111-1111-111111111107'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440083'::uuid, 'Apple Watch Series 9 GPS 45mm', 'WEA-APP-001', '195949031234', 'Apple Watch Series 9 GPS 45mm Medianoche', 1999000, 1529000, 'COP', 'COP', 15, 6, 30, '11111111-1111-1111-1111-111111111107'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440084'::uuid, 'Banda Xiaomi Smart Band 8 Active', 'WEA-XIA-001', '6941812734308', 'Banda Xiaomi Smart Band 8 Active Rosado', 119900, 89900, 'COP', 'COP', 50, 20, 100, '11111111-1111-1111-1111-111111111107'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440085'::uuid, 'Smartwatch Samsung Galaxy Watch FE', 'WEA-SAM-002', '8806094867890', 'Samsung Galaxy Watch FE 40mm Negro Grafito', 799000, 619000, 'COP', 'COP', 25, 10, 50, '11111111-1111-1111-1111-111111111107'::uuid, '33333333-3333-3333-3333-333333333301'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440086'::uuid, 'Audífonos LG Tone Free T90', 'AUD-LG-001', '8806098578934', 'LG Tone Free T90 con Dolby Atmos y ANC', 899000, 689000, 'COP', 'COP', 20, 8, 40, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333302'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440087'::uuid, 'Parlante JBL Charge 5 Bluetooth', 'AUD-JBL-002', '050036389234', 'Parlante JBL Charge 5 Bluetooth PowerBank', 699000, 539000, 'COP', 'COP', 25, 10, 50, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440088'::uuid, 'AirPods 2da Gen con Estuche MagSafe', 'AUD-APP-002', '194252720226', 'Apple AirPods 2da Generación con Estuche MagSafe', 799000, 619000, 'COP', 'COP', 30, 12, 60, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333303'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440089'::uuid, 'Audífonos Sony WF-1000XM5 TWS', 'AUD-SON-003', '4548736156789', 'Sony WF-1000XM5 True Wireless con ANC', 1299000, 989000, 'COP', 'COP', 18, 8, 35, '11111111-1111-1111-1111-111111111105'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440090'::uuid, 'Banda Xiaomi Smart Band 8 Pro', 'WEA-XIA-002', '6941812756789', 'Xiaomi Smart Band 8 Pro con GPS Negro', 299000, 229000, 'COP', 'COP', 35, 15, 70, '11111111-1111-1111-1111-111111111107'::uuid, '33333333-3333-3333-3333-333333333304'::uuid, 'unidad', 19, 'active', NOW(), NOW()),

-- VIDEOJUEGOS Y DEPORTES (10 productos)
('44444444-4444-4444-4444-444444440091'::uuid, 'Consola PlayStation 5 Slim 1TB', 'GAM-SON-001', '4948872416351', 'PlayStation 5 Slim Digital Edition 1TB', 2299000, 1759000, 'COP', 'COP', 12, 5, 25, '11111111-1111-1111-1111-111111111106'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440092'::uuid, 'Consola Xbox Series S 512GB', 'GAM-XBO-001', '889842734560', 'Xbox Series S 512GB Blanca', 1299000, 989000, 'COP', 'COP', 15, 6, 30, '11111111-1111-1111-1111-111111111106'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440093'::uuid, 'Control PlayStation 5 DualSense', 'GAM-SON-002', '4948872416054', 'Control PS5 DualSense Inalámbrico Midnight Black', 299000, 229000, 'COP', 'COP', 35, 15, 70, '11111111-1111-1111-1111-111111111106'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440094'::uuid, 'Control Xbox Series Shock Blue', 'GAM-XBO-002', '889842667564', 'Control Xbox Series Inalámbrico Shock Blue', 279000, 219000, 'COP', 'COP', 30, 12, 60, '11111111-1111-1111-1111-111111111106'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440095'::uuid, 'Caminadora Eléctrica 2.5HP', 'DEP-KAL-001', '7702155478934', 'Caminadora Eléctrica Kalley 2.5HP Plegable', 1499000, 1149000, 'COP', 'COP', 10, 4, 20, '11111111-1111-1111-1111-111111111108'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440096'::uuid, 'Bicicleta Estática Spinning', 'DEP-KAL-002', '7702155489456', 'Bicicleta Estática Kalley Spinning con Monitor', 799000, 619000, 'COP', 'COP', 15, 6, 30, '11111111-1111-1111-1111-111111111108'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440097'::uuid, 'Juego God of War Ragnarök PS5', 'GAM-SON-003', '7116802321234', 'God of War Ragnarök PlayStation 5', 249000, 199000, 'COP', 'COP', 25, 10, 50, '11111111-1111-1111-1111-111111111106'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440098'::uuid, 'Kit Pesas Ajustables 20Kg', 'DEP-KAL-003', '7702155498765', 'Kit Pesas Mancuernas Ajustables 20Kg con Barra', 299000, 229000, 'COP', 'COP', 20, 8, 40, '11111111-1111-1111-1111-111111111108'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440099'::uuid, 'Tapete Yoga Premium 6mm', 'DEP-KAL-004', '7702155501234', 'Tapete Yoga Antideslizante 6mm con Bolso', 89000, 69000, 'COP', 'COP', 40, 15, 80, '11111111-1111-1111-1111-111111111108'::uuid, '33333333-3333-3333-3333-333333333311'::uuid, 'unidad', 19, 'active', NOW(), NOW()),
('44444444-4444-4444-4444-444444440100'::uuid, 'Consola Nintendo Switch OLED', 'GAM-NIN-001', '045496882785', 'Nintendo Switch OLED 64GB Neón', 1699000, 1299000, 'COP', 'COP', 18, 8, 35, '11111111-1111-1111-1111-111111111106'::uuid, '33333333-3333-3333-3333-333333333308'::uuid, 'unidad', 19, 'active', NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET 
    name = EXCLUDED.name,
    sale_price = EXCLUDED.sale_price,
    purchase_price = EXCLUDED.purchase_price,
    stock_quantity = EXCLUDED.stock_quantity;

-- =================================================================
-- PARTE 4: CLIENTES (NATURALES Y JURÍDICOS)
-- =================================================================

INSERT INTO customers (id, customer_type, company_name, contact_name, tax_id, email, phone, mobile, address, city, state, country, postal_code, customer_code, payment_terms, credit_limit, status, notes, created_at, updated_at) VALUES
-- CLIENTES JURÍDICOS (Empresas)
('55555555-5555-5555-5555-555555550001'::uuid, 'company', 'Constructora Edificar S.A.S.', 'Arquitecto Carlos Ramirez', '900123456-7', 'compras@edificar.com.co', '+57 1 3101234567', '+57 310 1234567', 'Calle 26 #68-22', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'CLI-001', 60, 50000000, 'active', 'Cliente corporativo VIP - Construcción', NOW(), NOW()),
('55555555-5555-5555-5555-555555550002'::uuid, 'company', 'Almacenes La Gran Vía Ltda.', 'Maria Elena Torres', '800234567-8', 'proveeduria@lagranvia.com', '+57 2 4445566', '+57 320 2345678', 'Carrera 5 #12-45', 'Cali', 'Valle del Cauca', 'Colombia', '760001', 'CLI-002', 45, 30000000, 'active', 'Cadena de tiendas retail', NOW(), NOW()),
('55555555-5555-5555-5555-555555550003'::uuid, 'company', 'Hoteles del Caribe S.A.', 'Diego Mendoza', '900345678-9', 'compras@hotelcaribe.com.co', '+57 5 6667788', '+57 315 3456789', 'Avenida del Mar #40-10', 'Cartagena', 'Bolívar', 'Colombia', '130001', 'CLI-003', 30, 40000000, 'active', 'Cadena hotelera - 5 hoteles', NOW(), NOW()),
('55555555-5555-5555-5555-555555550004'::uuid, 'company', 'Colegio San Ignacio', 'Rectora Ana Patricia Lopez', '890456789-0', 'coordinacion@sanignacio.edu.co', '+57 4 3334455', '+57 300 4567890', 'Calle 50 #34-12', 'Medellín', 'Antioquia', 'Colombia', '050001', 'CLI-004', 90, 25000000, 'active', 'Institución educativa privada', NOW(), NOW()),
('55555555-5555-5555-5555-555555550005'::uuid, 'company', 'Clínica Santa Fe I.P.S.', 'Dr. Roberto Castillo', '900567890-1', 'dotacion@clinicasantafe.com', '+57 1 6669988', '+57 312 5678901', 'Carrera 7 #119-14', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'CLI-005', 45, 60000000, 'active', 'IPS - Equipos médicos y dotación', NOW(), NOW()),
('55555555-5555-5555-5555-555555550006'::uuid, 'company', 'Supermercados La Economía', 'Gerente Claudia Moreno', '800678901-2', 'administracion@laeconomia.com.co', '+57 7 8887766', '+57 318 6789012', 'Calle 15 #23-45', 'Bucaramanga', 'Santander', 'Colombia', '680001', 'CLI-006', 30, 35000000, 'active', 'Cadena de supermercados regional', NOW(), NOW()),
('55555555-5555-5555-5555-555555550007'::uuid, 'company', 'Restaurantes Delicias del Valle', 'Chef Juan Pablo Ruiz', '900789012-3', 'compras@deliciasvalle.com', '+57 2 7776655', '+57 316 7890123', 'Avenida 5N #23-90', 'Cali', 'Valle del Cauca', 'Colombia', '760001', 'CLI-007', 15, 15000000, 'active', 'Cadena de restaurantes - 8 sedes', NOW(), NOW()),
('55555555-5555-5555-5555-555555550008'::uuid, 'company', 'Transportes Rápidos del Norte', 'Coordinador Luis Parra', '890890123-4', 'logistica@rapidosnorte.com.co', '+57 5 5554433', '+57 314 8901234', 'Km 5 Vía Barranquilla', 'Barranquilla', 'Atlántico', 'Colombia', '080001', 'CLI-008', 60, 20000000, 'active', 'Empresa de transporte de carga', NOW(), NOW()),
('55555555-5555-5555-5555-555555550009'::uuid, 'company', 'Gimnasios FitZone Colombia', 'Directora Sandra Gutierrez', '900901234-5', 'equipos@fitzone.com.co', '+57 1 4443322', '+57 311 9012345', 'Calle 85 #15-25', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'CLI-009', 45, 30000000, 'active', 'Cadena de gimnasios - 12 sedes', NOW(), NOW()),
('55555555-5555-5555-5555-555555550010'::uuid, 'company', 'Agencia de Publicidad Creativa', 'Director Andrés Silva', '800012345-6', 'produccion@agenciacreativa.com', '+57 4 2221111', '+57 319 0123456', 'Carrera 43A #10-30', 'Medellín', 'Antioquia', 'Colombia', '050001', 'CLI-010', 30, 18000000, 'active', 'Agencia de publicidad y marketing', NOW(), NOW()),

-- CLIENTES NATURALES (Personas)
('55555555-5555-5555-5555-555555550011'::uuid, 'individual', 'Laura Marcela Rodriguez', 'Laura Marcela Rodriguez', '52456789', 'laura.rodriguez@email.com', '+57 1 2223344', '+57 300 1112233', 'Calle 45 #12-34 Apto 501', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'CLI-011', 0, 5000000, 'active', 'Cliente frecuente - Electrónica', NOW(), NOW()),
('55555555-5555-5555-5555-555555550012'::uuid, 'individual', 'Pedro Antonio Gómez', 'Pedro Antonio Gómez', '1045678901', 'pedro.gomez@email.com', '+57 4 3334455', '+57 310 2223344', 'Carrera 70 #34-12', 'Medellín', 'Antioquia', 'Colombia', '050001', 'CLI-012', 0, 3000000, 'active', 'Cliente VIP - Electrodomésticos', NOW(), NOW()),
('55555555-5555-5555-5555-555555550013'::uuid, 'individual', 'Camila Andrea Vargas', 'Camila Andrea Vargas', '1065432109', 'camila.vargas@email.com', '+57 2 5556677', '+57 315 3334455', 'Avenida 6N #45-23', 'Cali', 'Valle del Cauca', 'Colombia', '760001', 'CLI-013', 0, 4000000, 'active', 'Cliente habitual - Celulares', NOW(), NOW()),
('55555555-5555-5555-5555-555555550014'::uuid, 'individual', 'Jorge Luis Martínez', 'Jorge Luis Martínez', '80123456', 'jorge.martinez@email.com', '+57 5 7778899', '+57 320 4445566', 'Calle 72 #45-67', 'Barranquilla', 'Atlántico', 'Colombia', '080001', 'CLI-014', 0, 2500000, 'active', 'Cliente regular', NOW(), NOW()),
('55555555-5555-5555-5555-555555550015'::uuid, 'individual', 'Diana Carolina Pérez', 'Diana Carolina Pérez', '1098765432', 'diana.perez@email.com', '+57 7 4443322', '+57 312 5556677', 'Carrera 27 #34-90', 'Bucaramanga', 'Santander', 'Colombia', '680001', 'CLI-015', 0, 3500000, 'active', 'Cliente nuevo - Alto potencial', NOW(), NOW()),
('55555555-5555-5555-5555-555555550016'::uuid, 'individual', 'Carlos Andrés Ruiz', 'Carlos Andrés Ruiz', '79345678', 'carlos.ruiz@email.com', '+57 6 5554433', '+57 318 6667788', 'Calle 13 #23-45', 'Pereira', 'Risaralda', 'Colombia', '660001', 'CLI-016', 0, 2000000, 'active', 'Cliente ocasional', NOW(), NOW()),
('55555555-5555-5555-5555-555555550017'::uuid, 'individual', 'Valentina López Muñoz', 'Valentina López Muñoz', '1087654321', 'valentina.lopez@email.com', '+57 1 6665544', '+57 301 7778899', 'Calle 100 #15-23 Torre 2', 'Bogotá', 'Cundinamarca', 'Colombia', '110111', 'CLI-017', 0, 6000000, 'active', 'Cliente premium - Tecnología', NOW(), NOW()),
('55555555-5555-5555-5555-555555550018'::uuid, 'individual', 'Miguel Ángel Castro', 'Miguel Ángel Castro', '1076543210', 'miguel.castro@email.com', '+57 4 7776655', '+57 316 8889900', 'Carrera 80 #50-34', 'Medellín', 'Antioquia', 'Colombia', '050001', 'CLI-018', 0, 3000000, 'active', 'Cliente frecuente - Gaming', NOW(), NOW()),
('55555555-5555-5555-5555-555555550019'::uuid, 'individual', 'Sofia Fernanda Díaz', 'Sofia Fernanda Díaz', '52987654', 'sofia.diaz@email.com', '+57 2 8887766', '+57 319 9990011', 'Avenida Roosevelt #45-12', 'Cali', 'Valle del Cauca', 'Colombia', '760001', 'CLI-019', 0, 2500000, 'active', 'Cliente habitual - Audio', NOW(), NOW()),
('55555555-5555-5555-5555-555555550020'::uuid, 'individual', 'Ricardo Hernández Soto', 'Ricardo Hernández Soto', '1034567890', 'ricardo.hernandez@email.com', '+57 5 9998877', '+57 311 0011122', 'Calle 85 #67-89', 'Cartagena', 'Bolívar', 'Colombia', '130001', 'CLI-020', 0, 4500000, 'active', 'Cliente VIP - Hogar inteligente', NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET 
    company_name = EXCLUDED.company_name,
    contact_name = EXCLUDED.contact_name,
    email = EXCLUDED.email,
    phone = EXCLUDED.phone;

-- =================================================================
-- VERIFICACIÓN Y RESUMEN
-- =================================================================

-- Verificar que todo se creó correctamente
DO $$
BEGIN
    RAISE NOTICE '=================================================================';
    RAISE NOTICE 'RESUMEN DE DATOS CREADOS';
    RAISE NOTICE '=================================================================';
    RAISE NOTICE 'Categorías principales: %', (SELECT COUNT(*) FROM product_categories WHERE parent_id IS NULL);
    RAISE NOTICE 'Subcategorías: %', (SELECT COUNT(*) FROM product_categories WHERE parent_id IS NOT NULL);
    RAISE NOTICE 'Proveedores: %', (SELECT COUNT(*) FROM suppliers);
    RAISE NOTICE 'Productos: %', (SELECT COUNT(*) FROM products);
    RAISE NOTICE 'Clientes jurídicos: %', (SELECT COUNT(*) FROM customers WHERE customer_type = 'company');
    RAISE NOTICE 'Clientes naturales: %', (SELECT COUNT(*) FROM customers WHERE customer_type = 'individual');
    RAISE NOTICE '=================================================================';
    RAISE NOTICE 'PRODUCTOS POR CATEGORÍA';
    RAISE NOTICE '=================================================================';
END $$;

-- Mostrar resumen de productos por categoría
SELECT 
    pc.name AS categoria,
    COUNT(p.id) AS cantidad_productos,
    TO_CHAR(SUM(p.sale_price * p.stock_quantity), 'FM$999,999,999,999') AS valor_inventario
FROM products p
JOIN product_categories pc ON p.category_id = pc.id
GROUP BY pc.name
ORDER BY cantidad_productos DESC;

-- =================================================================
-- FIN DEL SCRIPT
-- =================================================================
