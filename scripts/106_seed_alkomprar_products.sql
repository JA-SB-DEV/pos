-- Script para crear 100 productos de prueba tipo Alkomprar
-- Incluye categorías, proveedores y productos con datos realistas

-- =====================================================
-- PARTE 1: CREAR CATEGORÍAS
-- =====================================================

-- Categorías principales
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
(gen_random_uuid(), 'Electrónica', 'Productos electrónicos y tecnología', NULL, NOW(), NOW()),
(gen_random_uuid(), 'Electrodomésticos', 'Línea blanca y electrodomésticos del hogar', NULL, NOW(), NOW()),
(gen_random_uuid(), 'Muebles', 'Muebles para el hogar y oficina', NULL, NOW(), NOW()),
(gen_random_uuid(), 'Deportes', 'Artículos deportivos y fitness', NULL, NOW(), NOW()),
(gen_random_uuid(), 'Hogar', 'Decoración y accesorios para el hogar', NULL, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Subcategorías de Electrónica
WITH cat_electronica AS (SELECT id FROM product_categories WHERE name = 'Electrónica')
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
(gen_random_uuid(), 'Televisores', 'Smart TVs y televisores', (SELECT id FROM cat_electronica), NOW(), NOW()),
(gen_random_uuid(), 'Computadores', 'Laptops, tablets y computadores de escritorio', (SELECT id FROM cat_electronica), NOW(), NOW()),
(gen_random_uuid(), 'Celulares', 'Smartphones y accesorios', (SELECT id FROM cat_electronica), NOW(), NOW()),
(gen_random_uuid(), 'Audio', 'Audífonos, parlantes y equipos de sonido', (SELECT id FROM cat_electronica), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Subcategorías de Electrodomésticos
WITH cat_electro AS (SELECT id FROM product_categories WHERE name = 'Electrodomésticos')
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
(gen_random_uuid(), 'Línea Blanca', 'Neveras, lavadoras, secadoras', (SELECT id FROM cat_electro), NOW(), NOW()),
(gen_random_uuid(), 'Pequeños Electrodomésticos', 'Licuadoras, batidoras, planchas', (SELECT id FROM cat_electro), NOW(), NOW()),
(gen_random_uuid(), 'Climatización', 'Aire acondicionado, ventiladores', (SELECT id FROM cat_electro), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Subcategorías de Muebles
WITH cat_muebles AS (SELECT id FROM product_categories WHERE name = 'Muebles')
INSERT INTO product_categories (id, name, description, parent_id, created_at, updated_at) VALUES
(gen_random_uuid(), 'Sala', 'Muebles para sala de estar', (SELECT id FROM cat_muebles), NOW(), NOW()),
(gen_random_uuid(), 'Comedor', 'Mesas, sillas y comedores', (SELECT id FROM cat_muebles), NOW(), NOW()),
(gen_random_uuid(), 'Habitación', 'Camas, closets y muebles para dormitorio', (SELECT id FROM cat_muebles), NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- PARTE 2: CREAR PROVEEDORES
-- =====================================================

-- Fixed payment_terms from string to integer (days)
INSERT INTO suppliers (id, company_name, contact_name, email, phone, address, city, country, tax_id, payment_terms, status, created_at, updated_at) VALUES
(gen_random_uuid(), 'Samsung Colombia S.A.', 'Carlos Mendez', 'ventas@samsung.com.co', '+57 1 3001234567', 'Calle 100 #19-61', 'Bogotá', 'Colombia', '900123456-1', 30, 'active', NOW(), NOW()),
(gen_random_uuid(), 'LG Electronics Colombia', 'Maria Rodriguez', 'comercial@lg.com.co', '+57 1 3007654321', 'Carrera 7 #71-21', 'Bogotá', 'Colombia', '900234567-2', 30, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Whirlpool Colombia', 'Juan Torres', 'ventas@whirlpool.com.co', '+57 4 4445566', 'Autopista Sur #45-88', 'Medellín', 'Colombia', '900345678-3', 45, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Haceb S.A.', 'Ana Martinez', 'comercial@haceb.com', '+57 4 4447788', 'Carrera 50 #12-34', 'Medellín', 'Colombia', '890456789-4', 30, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Sony Colombia', 'Pedro Gomez', 'ventas@sony.com.co', '+57 1 3009876543', 'Calle 26 #92-32', 'Bogotá', 'Colombia', '900567890-5', 30, 'active', NOW(), NOW()),
(gen_random_uuid(), 'HP Colombia', 'Laura Diaz', 'ventas@hp.com.co', '+57 1 3005554433', 'Calle 113 #7-21', 'Bogotá', 'Colombia', '900678901-6', 45, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Lenovo Colombia', 'Diego Silva', 'comercial@lenovo.com.co', '+57 1 3006665544', 'Carrera 9 #99-07', 'Bogotá', 'Colombia', '900789012-7', 30, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Xiaomi Colombia', 'Sofia Lopez', 'ventas@xiaomi.com.co', '+57 1 3008887766', 'Calle 72 #10-34', 'Bogotá', 'Colombia', '900890123-8', 30, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Mabe Colombia', 'Ricardo Castro', 'comercial@mabe.com.co', '+57 1 3007776655', 'Autopista Norte Km 18', 'Bogotá', 'Colombia', '890901234-9', 45, 'active', NOW(), NOW()),
(gen_random_uuid(), 'Kalley', 'Carmen Ruiz', 'ventas@kalley.com.co', '+57 2 6663322', 'Carrera 100 #15-90', 'Cali', 'Colombia', '890012345-0', 30, 'active', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- PARTE 3: CREAR 100 PRODUCTOS
-- =====================================================

-- Crear variables temporales para categorías y proveedores
DO $$
DECLARE
    cat_televisores UUID;
    cat_computadores UUID;
    cat_celulares UUID;
    cat_linea_blanca UUID;
    cat_peq_electro UUID;
    cat_sala UUID;
    cat_comedor UUID;
    cat_habitacion UUID;
    
    prov_samsung UUID;
    prov_lg UUID;
    prov_whirlpool UUID;
    prov_haceb UUID;
    prov_sony UUID;
    prov_hp UUID;
    prov_lenovo UUID;
    prov_xiaomi UUID;
    prov_mabe UUID;
    prov_kalley UUID;
BEGIN
    -- Obtener IDs de categorías
    SELECT id INTO cat_televisores FROM product_categories WHERE name = 'Televisores';
    SELECT id INTO cat_computadores FROM product_categories WHERE name = 'Computadores';
    SELECT id INTO cat_celulares FROM product_categories WHERE name = 'Celulares';
    SELECT id INTO cat_linea_blanca FROM product_categories WHERE name = 'Línea Blanca';
    SELECT id INTO cat_peq_electro FROM product_categories WHERE name = 'Pequeños Electrodomésticos';
    SELECT id INTO cat_sala FROM product_categories WHERE name = 'Sala';
    SELECT id INTO cat_comedor FROM product_categories WHERE name = 'Comedor';
    SELECT id INTO cat_habitacion FROM product_categories WHERE name = 'Habitación';
    
    -- Obtener IDs de proveedores
    SELECT id INTO prov_samsung FROM suppliers WHERE company_name = 'Samsung Colombia S.A.';
    SELECT id INTO prov_lg FROM suppliers WHERE company_name = 'LG Electronics Colombia';
    SELECT id INTO prov_whirlpool FROM suppliers WHERE company_name = 'Whirlpool Colombia';
    SELECT id INTO prov_haceb FROM suppliers WHERE company_name = 'Haceb S.A.';
    SELECT id INTO prov_sony FROM suppliers WHERE company_name = 'Sony Colombia';
    SELECT id INTO prov_hp FROM suppliers WHERE company_name = 'HP Colombia';
    SELECT id INTO prov_lenovo FROM suppliers WHERE company_name = 'Lenovo Colombia';
    SELECT id INTO prov_xiaomi FROM suppliers WHERE company_name = 'Xiaomi Colombia';
    SELECT id INTO prov_mabe FROM suppliers WHERE company_name = 'Mabe Colombia';
    SELECT id INTO prov_kalley FROM suppliers WHERE company_name = 'Kalley';
    
    -- Insertar productos (ejemplo con primeros 10)
    INSERT INTO products (id, name, product_code, barcode, description, sale_price, purchase_price, sale_price_currency, purchase_price_currency, stock_quantity, min_stock_level, max_stock_level, category_id, supplier_id, unit, tax_rate, status, created_at, updated_at) VALUES
    (gen_random_uuid(), 'Smart TV Samsung 55" 4K UHD', 'PROD-0001', '7798137500015', 'Televisor Samsung Crystal UHD 55 pulgadas con procesador Crystal 4K', 2499000, 1899000, 'COP', 'COP', 15, 5, 30, cat_televisores, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV LG 65" OLED', 'PROD-0002', '7798137500022', 'Televisor LG OLED 65 pulgadas con Dolby Vision y ThinQ AI', 4999000, 3799000, 'COP', 'COP', 8, 3, 15, cat_televisores, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV Samsung 43" Full HD', 'PROD-0003', '7798137500039', 'Televisor Samsung Full HD 43 pulgadas con HDR', 1299000, 989000, 'COP', 'COP', 25, 10, 50, cat_televisores, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV Sony 50" 4K', 'PROD-0004', '7798137500046', 'Televisor Sony Bravia 50" con Google TV y 4K HDR', 2199000, 1679000, 'COP', 'COP', 12, 5, 25, cat_televisores, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV LG 55" NanoCell', 'PROD-0005', '7798137500053', 'LG NanoCell 55" con AI ThinQ y Full Array Dimming', 2799000, 2129000, 'COP', 'COP', 10, 5, 20, cat_televisores, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV Samsung 75" QLED', 'PROD-0006', '7798137500060', 'Samsung QLED 75" con Quantum HDR y Object Tracking Sound', 5999000, 4569000, 'COP', 'COP', 5, 2, 10, cat_televisores, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV Kalley 32" HD', 'PROD-0007', '7798137500077', 'Televisor Kalley 32 pulgadas HD Ready con USB', 599000, 459000, 'COP', 'COP', 40, 15, 80, cat_televisores, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV Sony 65" 4K', 'PROD-0008', '7798137500084', 'Sony Bravia XR 65" con procesador Cognitive XR', 4499000, 3429000, 'COP', 'COP', 7, 3, 15, cat_televisores, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV LG 43" 4K', 'PROD-0009', '7798137500091', 'LG UHD 43" con Active HDR y webOS', 1699000, 1299000, 'COP', 'COP', 18, 8, 35, cat_televisores, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smart TV Samsung 85" Neo QLED', 'PROD-0010', '7798137500107', 'Samsung Neo QLED 85" con Quantum Matrix Technology', 9999000, 7629000, 'COP', 'COP', 3, 1, 5, cat_televisores, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop HP 15.6" Core i5', 'PROD-0011', '7798137500114', 'Laptop HP 15.6" Intel Core i5 8GB RAM 512GB SSD', 2299000, 1759000, 'COP', 'COP', 20, 8, 40, cat_computadores, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop Lenovo IdeaPad 14"', 'PROD-0012', '7798137500121', 'Lenovo IdeaPad 14" AMD Ryzen 5 8GB RAM 256GB SSD', 1899000, 1449000, 'COP', 'COP', 25, 10, 50, cat_computadores, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop HP Pavilion 15.6" Core i7', 'PROD-0013', '7798137500138', 'HP Pavilion Core i7 16GB RAM 512GB SSD NVIDIA GTX', 3499000, 2669000, 'COP', 'COP', 15, 6, 30, cat_computadores, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop Lenovo ThinkPad 14"', 'PROD-0014', '7798137500145', 'Lenovo ThinkPad E14 Core i5 16GB RAM 512GB SSD', 3199000, 2439000, 'COP', 'COP', 12, 5, 25, cat_computadores, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'PC Escritorio HP All-in-One 24"', 'PROD-0015', '7798137500152', 'HP All-in-One 24" Core i5 8GB RAM 1TB HDD', 2799000, 2139000, 'COP', 'COP', 10, 4, 20, cat_computadores, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop HP 14" Celeron', 'PROD-0016', '7798137500169', 'HP 14" Intel Celeron 4GB RAM 128GB SSD', 1299000, 989000, 'COP', 'COP', 30, 12, 60, cat_computadores, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop Lenovo Legion 15.6" Gaming', 'PROD-0017', '7798137500176', 'Lenovo Legion Core i7 16GB RAM 1TB SSD RTX 3060', 5499000, 4199000, 'COP', 'COP', 8, 3, 15, cat_computadores, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'PC Escritorio Lenovo Tower', 'PROD-0018', '7798137500183', 'Lenovo Tower Core i5 8GB RAM 1TB HDD', 2199000, 1679000, 'COP', 'COP', 15, 6, 30, cat_computadores, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop HP Envy 13.3" Touch', 'PROD-0019', '7798137500190', 'HP Envy 13.3" FHD Touch Core i7 16GB RAM 512GB SSD', 4299000, 3279000, 'COP', 'COP', 10, 4, 20, cat_computadores, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Laptop Lenovo Yoga 14" 2 en 1', 'PROD-0020', '7798137500206', 'Lenovo Yoga Convertible Core i5 8GB RAM 256GB SSD Touch', 3299000, 2519000, 'COP', 'COP', 12, 5, 25, cat_computadores, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Tablet Samsung Galaxy Tab S8', 'PROD-0021', '7798137500213', 'Samsung Galaxy Tab S8 11" 128GB WiFi con S Pen', 1999000, 1529000, 'COP', 'COP', 18, 8, 35, cat_computadores, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'iPad 10.2" 64GB WiFi', 'PROD-0022', '7798137500220', 'Apple iPad 10.2" 64GB WiFi Gris Espacial', 1599000, 1219000, 'COP', 'COP', 22, 10, 45, cat_computadores, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Monitor Samsung 24" Full HD', 'PROD-0023', '7798137500237', 'Monitor Samsung 24" LED Full HD con FreeSync', 449000, 349000, 'COP', 'COP', 35, 15, 70, cat_computadores, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Monitor LG 27" UltraWide', 'PROD-0024', '7798137500244', 'LG UltraWide 27" IPS Full HD 75Hz', 799000, 619000, 'COP', 'COP', 20, 8, 40, cat_computadores, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Teclado y Mouse Logitech Inalámbrico', 'PROD-0025', 'Combo Teclado y Mouse Logitech MK270 Inalámbrico', 89000, 69000, 'COP', 'COP', 50, 20, 100, cat_computadores, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Samsung Galaxy S23 Ultra 256GB', 'PROD-0026', '7798137500268', 'Samsung Galaxy S23 Ultra 256GB 12GB RAM Negro', 4999000, 3819000, 'COP', 'COP', 15, 6, 30, cat_celulares, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'iPhone 14 128GB', 'PROD-0027', '7798137500275', 'Apple iPhone 14 128GB Medianoche', 3799000, 2899000, 'COP', 'COP', 18, 8, 35, cat_celulares, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Xiaomi Redmi Note 12 Pro', 'PROD-0028', '7798137500282', 'Xiaomi Redmi Note 12 Pro 8GB RAM 256GB', 1299000, 999000, 'COP', 'COP', 30, 12, 60, cat_celulares, prov_xiaomi, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Samsung Galaxy A54 128GB', 'PROD-0029', '7798137500299', 'Samsung Galaxy A54 5G 128GB 8GB RAM Violeta', 1599000, 1219000, 'COP', 'COP', 25, 10, 50, cat_celulares, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'iPhone 13 256GB', 'PROD-0030', '7798137500305', 'Apple iPhone 13 256GB Azul', 3299000, 2519000, 'COP', 'COP', 12, 5, 25, cat_celulares, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Xiaomi 13 Lite 256GB', 'PROD-0031', '7798137500312', 'Xiaomi 13 Lite 256GB 8GB RAM Negro', 1799000, 1379000, 'COP', 'COP', 20, 8, 40, cat_celulares, prov_xiaomi, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Samsung Galaxy Z Flip5', 'PROD-0032', '7798137500329', 'Samsung Galaxy Z Flip5 256GB Lavanda', 3999000, 3059000, 'COP', 'COP', 8, 3, 15, cat_celulares, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Xiaomi Poco X5 Pro', 'PROD-0033', '7798137500336', 'Xiaomi Poco X5 Pro 256GB 8GB RAM Amarillo', 1099000, 839000, 'COP', 'COP', 28, 12, 55, cat_celulares, prov_xiaomi, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Samsung Galaxy A34 128GB', 'PROD-0034', '7798137500343', 'Samsung Galaxy A34 5G 128GB 6GB RAM Grafito', 1199000, 919000, 'COP', 'COP', 35, 15, 70, cat_celulares, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'iPhone SE 64GB', 'PROD-0035', '7798137500350', 'Apple iPhone SE 64GB (PRODUCT)RED', 1899000, 1449000, 'COP', 'COP', 22, 10, 45, cat_celulares, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Xiaomi Redmi 12 128GB', 'PROD-0036', '7798137500367', 'Xiaomi Redmi 12 128GB 4GB RAM Azul', 599000, 459000, 'COP', 'COP', 45, 20, 90, cat_celulares, prov_xiaomi, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Audífonos Sony WH-1000XM5', 'PROD-0037', '7798137500374', 'Sony WH-1000XM5 Bluetooth con Cancelación de Ruido', 1399000, 1069000, 'COP', 'COP', 25, 10, 50, cat_audio, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'AirPods Pro 2da Gen', 'PROD-0038', '7798137500381', 'Apple AirPods Pro 2da Generación con MagSafe', 1099000, 839000, 'COP', 'COP', 30, 12, 60, cat_audio, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Audífonos Samsung Galaxy Buds2 Pro', 'PROD-0039', '7798137500398', 'Samsung Galaxy Buds2 Pro con ANC Violeta', 699000, 539000, 'COP', 'COP', 35, 15, 70, cat_audio, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Smartwatch Samsung Galaxy Watch6', 'PROD-0040', '7798137500404', 'Samsung Galaxy Watch6 40mm BT Negro', 1299000, 989000, 'COP', 'COP', 20, 8, 40, cat_celulares, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Nevera Samsung French Door 28 pies', 'PROD-0041', '7798137500411', 'Nevera Samsung French Door 28p Twin Cooling Plus Inox', 4299000, 3279000, 'COP', 'COP', 8, 3, 15, cat_linea_blanca, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Nevera LG Side by Side 26 pies', 'PROD-0042', '7798137500428', 'LG Side by Side 26p Inverter No Frost Acero', 3799000, 2899000, 'COP', 'COP', 10, 4, 20, cat_linea_blanca, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Lavadora LG 22 Kg Carga Superior', 'PROD-0043', '7798137500435', 'Lavadora LG 22Kg Carga Superior Inverter TurboDrum', 1899000, 1449000, 'COP', 'COP', 15, 6, 30, cat_linea_blanca, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Lavadora Samsung 20 Kg Frontal', 'PROD-0044', '7798137500442', 'Samsung EcoBubble 20Kg Frontal con AI Control', 2599000, 1979000, 'COP', 'COP', 12, 5, 25, cat_linea_blanca, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Secadora Whirlpool 18 Kg', 'PROD-0045', '7798137500459', 'Secadora Whirlpool 18Kg a Gas Blanca', 1599000, 1219000, 'COP', 'COP', 10, 4, 20, cat_linea_blanca, prov_whirlpool, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Nevera Haceb 14 pies No Frost', 'PROD-0046', '7798137500466', 'Nevera Haceb 14p No Frost 2 Puertas Gris', 1699000, 1299000, 'COP', 'COP', 18, 8, 35, cat_linea_blanca, prov_haceb, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Estufa Mabe 6 Puestos', 'PROD-0047', '7798137500473', 'Estufa Mabe 6 Puestos a Gas con Encendido Eléctrico', 1399000, 1069000, 'COP', 'COP', 12, 5, 25, cat_linea_blanca, prov_mabe, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Horno Microondas Samsung 1.4 pies', 'PROD-0048', '7798137500480', 'Microondas Samsung 1.4p 40L con Grill Negro', 599000, 459000, 'COP', 'COP', 25, 10, 50, cat_linea_blanca, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Lavaplatos Whirlpool 14 Servicios', 'PROD-0049', '7798137500497', 'Lavavajillas Whirlpool 14 Servicios Inox', 2299000, 1759000, 'COP', 'COP', 8, 3, 15, cat_peq_electro, prov_whirlpool, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Calentador de Agua Haceb 10L', 'PROD-0050', '7798137500503', 'Calentador de Agua Haceb 10L a Gas Blanco', 449000, 349000, 'COP', 'COP', 20, 8, 40, cat_peq_electro, prov_haceb, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Nevera Minibar Kalley 3.2 pies', 'PROD-0051', '7798137500510', 'Minibar Kalley 3.2p Compacta Negra', 499000, 379000, 'COP', 'COP', 30, 12, 60, cat_linea_blanca, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Congelador Mabe 7 pies', 'PROD-0052', '7798137500527', 'Congelador Horizontal Mabe 7p Blanco', 1199000, 919000, 'COP', 'COP', 12, 5, 25, cat_linea_blanca, prov_mabe, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Lavadora Haceb 13 Kg Twin Tub', 'PROD-0053', '7798137500534', 'Lavadora Haceb 13Kg Doble Tina Blanca', 899000, 689000, 'COP', 'COP', 18, 8, 35, cat_peq_electro, prov_haceb, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Estufa Whirlpool 4 Puestos', 'PROD-0054', '7798137500541', 'Estufa Whirlpool 4 Puestos Empotrable Acero', 799000, 619000, 'COP', 'COP', 15, 6, 30, cat_peq_electro, prov_whirlpool, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Campana Extractora Mabe 60cm', 'PROD-0055', '7798137500558', 'Campana Extractora Mabe 60cm Acero con LED', 599000, 459000, 'COP', 'COP', 20, 8, 40, cat_peq_electro, prov_mabe, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Centro de Lavado LG 17 Kg', 'PROD-0056', '7798137500565', 'Centro de Lavado LG 17Kg Lavadora + Secadora Torre', 3999000, 3059000, 'COP', 'COP', 6, 2, 12, cat_linea_blanca, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Purificador de Agua Samsung', 'PROD-0057', '7798137500572', 'Purificador de Agua Samsung con Enfriamiento', 899000, 689000, 'COP', 'COP', 15, 6, 30, cat_peq_electro, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Aspiradora LG CordZero', 'PROD-0058', '7798137500589', 'Aspiradora LG CordZero Inalámbrica con Estación', 1799000, 1379000, 'COP', 'COP', 12, 5, 25, cat_peq_electro, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Aire Acondicionado Samsung 12000 BTU', 'PROD-0059', '7798137500596', 'Aire Acondicionado Samsung 12000 BTU Inverter', 1899000, 1449000, 'COP', 'COP', 10, 4, 20, cat_peq_electro, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Ventilador de Torre Kalley', 'PROD-0060', '7798137500602', 'Ventilador de Torre Kalley con Control Remoto', 199000, 149000, 'COP', 'COP', 40, 15, 80, cat_peq_electro, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Sofá Seccional 5 Puestos Gris', 'PROD-0061', '7798137500619', 'Sofá Seccional en L 5 Puestos Tela Gris con Cojines', 2999000, 2299000, 'COP', 'COP', 5, 2, 10, cat_sala, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Comedor 6 Puestos Moderno', 'PROD-0062', '7798137500626', 'Comedor 6 Puestos Madera y Vidrio Negro', 1899000, 1449000, 'COP', 'COP', 8, 3, 15, cat_comedor, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Cama Queen con Colchón', 'PROD-0063', '7798137500633', 'Cama Queen Base + Colchón Semiortopédico', 1599000, 1219000, 'COP', 'COP', 10, 4, 20, cat_habitacion, prov_whirlpool, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Closet 3 Puertas con Espejo', 'PROD-0064', '7798137500640', 'Closet 3 Puertas Melamina Blanco con Espejo Central', 1299000, 989000, 'COP', 'COP', 6, 2, 12, cat_habitacion, prov_haceb, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Mesa Centro Moderna', 'PROD-0065', '7798137500657', 'Mesa de Centro Moderna Vidrio y Madera Negro', 499000, 379000, 'COP', 'COP', 15, 6, 30, cat_sala, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Escritorio Ejecutivo con Cajonera', 'PROD-0066', '7798137500664', 'Escritorio Ejecutivo 1.40m con Cajonera Wengue', 799000, 619000, 'COP', 'COP', 12, 5, 25, cat_comedor, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Biblioteca 5 Niveles', 'PROD-0067', '7798137500671', 'Biblioteca Modular 5 Niveles Melamina Café', 599000, 459000, 'COP', 'COP', 18, 8, 35, cat_comedor, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Silla Gaming Ergonómica', 'PROD-0068', '7798137500688', 'Silla Gaming Ergonómica con Reposabrazos Negro/Rojo', 699000, 539000, 'COP', 'COP', 20, 8, 40, cat_comedor, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Mueble TV 60"', 'PROD-0069', '7798137500695', 'Mueble para TV hasta 60" con Cajones Wengue', 899000, 689000, 'COP', 'COP', 10, 4, 20, cat_sala, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Juego de Alcoba 5 Piezas', 'PROD-0070', '7798137500701', 'Juego Alcoba 5 Piezas Queen: Cama, 2 Mesas, Cómoda, Espejo', 3499000, 2669000, 'COP', 'COP', 4, 1, 8, cat_habitacion, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Colchón King Resortado', 'PROD-0071', '7798137500718', 'Colchón King Size Resortado con Pillow Top', 1999000, 1529000, 'COP', 'COP', 8, 3, 15, cat_habitacion, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Poltrona Reclinable', 'PROD-0072', '7798137500725', 'Poltrona Reclinable Cuero Sintético Café', 1299000, 989000, 'COP', 'COP', 12, 5, 25, cat_sala, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Butaco Alto para Barra', 'PROD-0073', '7798137500732', 'Butaco Alto Moderno Metálico Negro Set x2', 399000, 309000, 'COP', 'COP', 25, 10, 50, cat_comedor, prov_lg, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Tapete Decorativo 2x3m', 'PROD-0074', '7798137500749', 'Tapete Decorativo 2x3m Diseño Geométrico Gris', 299000, 229000, 'COP', 'COP', 30, 12, 60, cat_habitacion, prov_whirlpool, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Espejo Decorativo 80x120cm', 'PROD-0075', '7798137500756', 'Espejo Decorativo Marco Dorado 80x120cm', 499000, 379000, 'COP', 'COP', 15, 6, 30, cat_habitacion, prov_haceb, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Caminadora Eléctrica 2.5HP', 'PROD-0076', '7798137500763', 'Caminadora Eléctrica 2.5HP Plegable con Pantalla LCD', 1899000, 1449000, 'COP', 'COP', 8, 3, 15, cat_deportes, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Bicicleta Estática Spinning', 'PROD-0077', '7798137500770', 'Bicicleta Estática Spinning con Monitor Negro', 1299000, 989000, 'COP', 'COP', 12, 5, 25, cat_deportes, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Set Mancuernas 2-10Kg', 'PROD-0078', '7798137500787', 'Set Mancuernas Hexagonales 2-10Kg con Rack', 799000, 619000, 'COP', 'COP', 15, 6, 30, cat_deportes, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Banco Multifuncional Gym', 'PROD-0079', '7798137500794', 'Banco Multifuncional Ajustable para Gimnasio', 599000, 459000, 'COP', 'COP', 10, 4, 20, cat_deportes, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Balón Medicinal 5Kg', 'PROD-0080', '7798137500800', 'Balón Medicinal 5Kg Caucho Negro', 129000, 99000, 'COP', 'COP', 30, 12, 60, cat_deportes, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Mat Yoga Antideslizante', 'PROD-0081', '7798137500817', 'Mat de Yoga Antideslizante 6mm Morado', 79000, 59000, 'COP', 'COP', 50, 20, 100, cat_deportes, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Banda Elástica Set x5', 'PROD-0082', '7798137500824', 'Set 5 Bandas Elásticas Resistencia con Asas', 99000, 79000, 'COP', 'COP', 40, 15, 80, cat_deportes, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Guantes de Boxeo 12oz', 'PROD-0083', '7798137500831', 'Guantes de Boxeo 12oz Profesionales Rojos', 189000, 149000, 'COP', 'COP', 25, 10, 50, cat_deportes, prov_sony, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Cuerda Saltar Profesional', 'PROD-0084', '7798137500848', 'Cuerda para Saltar con Rodamientos de Bolas', 49000, 39000, 'COP', 'COP', 60, 25, 120, cat_deportes, prov_whirlpool, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Rodillo Foam Roller', 'PROD-0085', '7798137500855', 'Rodillo Foam Roller para Masaje Muscular 90cm', 89000, 69000, 'COP', 'COP', 35, 15, 70, cat_deportes, prov_haceb, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Juego Ollas 12 Piezas Acero', 'PROD-0086', '7798137500862', 'Juego de Ollas 12 Piezas Acero Inoxidable con Tapa', 299000, 229000, 'COP', 'COP', 20, 8, 40, cat_peq_electro, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Batidora de Pie 5 Velocidades', 'PROD-0087', '7798137500879', 'Batidora de Pie 5 Velocidades 4L Roja', 499000, 379000, 'COP', 'COP', 15, 6, 30, cat_peq_electro, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Licuadora 1.5L 10 Velocidades', 'PROD-0088', '7798137500886', 'Licuadora Vaso Vidrio 1.5L 10 Velocidades Negra', 199000, 149000, 'COP', 'COP', 30, 12, 60, cat_peq_electro, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Cafetera Express 15 Bares', 'PROD-0089', '7798137500893', 'Cafetera Express 15 Bares con Vaporizador', 799000, 619000, 'COP', 'COP', 12, 5, 25, cat_peq_electro, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Procesador de Alimentos 10 en 1', 'PROD-0090', '7798137500909', 'Procesador de Alimentos Multifuncional 10 en 1', 399000, 309000, 'COP', 'COP', 18, 8, 35, cat_peq_electro, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Juego Cubiertos 24 Piezas', 'PROD-0091', '7798137500916', 'Juego de Cubiertos 24 Piezas Acero Inoxidable', 149000, 119000, 'COP', 'COP', 25, 10, 50, cat_habitacion, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Vajilla 30 Piezas Porcelana', 'PROD-0092', '7798137500923', 'Vajilla 30 Piezas Porcelana Blanca con Diseño', 249000, 189000, 'COP', 'COP', 15, 6, 30, cat_habitacion, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Freidora de Aire 5L', 'PROD-0093', '7798137500930', 'Freidora de Aire 5L Digital sin Aceite Negra', 349000, 269000, 'COP', 'COP', 22, 10, 45, cat_peq_electro, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Tostadora 2 Rebanadas', 'PROD-0094', '7798137500947', 'Tostadora 2 Rebanadas con 7 Niveles Inox', 129000, 99000, 'COP', 'COP', 28, 12, 55, cat_peq_electro, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Set Cuchillos 6 Piezas Cerámicos', 'PROD-0095', '7798137500954', 'Set 6 Cuchillos Cerámicos con Soporte', 179000, 139000, 'COP', 'COP', 20, 8, 40, cat_habitacion, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Olla Arrocera 10 Tazas', 'PROD-0096', '7798137500961', 'Olla Arrocera Eléctrica 10 Tazas con Vaporera', 189000, 149000, 'COP', 'COP', 25, 10, 50, cat_peq_electro, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Extractor de Jugos Eléctrico', 'PROD-0097', '7798137500978', 'Extractor de Jugos Eléctrico Boca Ancha 500W', 299000, 229000, 'COP', 'COP', 15, 6, 30, cat_peq_electro, prov_kalley, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Sandwichera Antiadherente', 'PROD-0098', '7798137500985', 'Sandwichera Eléctrica Antiadherente Roja', 99000, 79000, 'COP', 'COP', 35, 15, 70, cat_peq_electro, prov_samsung, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Hervidor Eléctrico 1.7L', 'PROD-0099', '7798137500992', 'Hervidor Eléctrico 1.7L Acero Inoxidable', 119000, 89000, 'COP', 'COP', 30, 12, 60, cat_peq_electro, prov_hp, 'unidad', 19, 'active', NOW(), NOW()),
    (gen_random_uuid(), 'Termo para Café 1L', 'PROD-0100', '7798137501005', 'Termo para Café Acero Inoxidable 1L Plateado', 79000, 59000, 'COP', 'COP', 40, 15, 80, cat_habitacion, prov_lenovo, 'unidad', 19, 'active', NOW(), NOW());
END $$;

-- =====================================================
-- VERIFICACIÓN
-- =====================================================

-- Mostrar resumen de lo creado
SELECT '=== RESUMEN DE CATEGORÍAS ===' as info;
SELECT name, COUNT(*) as count FROM product_categories GROUP BY name ORDER BY name;

SELECT '=== RESUMEN DE PROVEEDORES ===' as info;
SELECT company_name, COUNT(*) FROM suppliers GROUP BY company_name;

SELECT '=== TOTAL DE PRODUCTOS ===' as info;
SELECT COUNT(*) as total_productos FROM products;

-- Mostrar productos por categoría
SELECT 
  c.name as categoria,
  COUNT(p.id) as total_productos
FROM product_categories c
LEFT JOIN products p ON p.category_id = c.id
GROUP BY c.name
ORDER BY total_productos DESC;
