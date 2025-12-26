-- Script de importación de datos de Alkomprar.com
-- Generado automáticamente

-- Insertar categorías principales
INSERT INTO product_categories (id, name, description, parent_id) 
VALUES 
  (gen_random_uuid(), 'Celulares', 'Smartphones y accesorios móviles', NULL),
  (gen_random_uuid(), 'Computadores', 'Computadores portátiles y de escritorio', NULL),
  (gen_random_uuid(), 'Electrodomésticos', 'Electrodomésticos para el hogar', NULL),
  (gen_random_uuid(), 'Televisores', 'Smart TV y equipos de video', NULL),
  (gen_random_uuid(), 'Audio', 'Equipos de audio y sonido', NULL),
  (gen_random_uuid(), 'Videojuegos', 'Consolas y videojuegos', NULL),
  (gen_random_uuid(), 'Smartwatch', 'Relojes inteligentes y wearables', NULL),
  (gen_random_uuid(), 'Deportes', 'Artículos deportivos y fitness', NULL),
  (gen_random_uuid(), 'Accesorios', 'Accesorios de electrónica', NULL),
  (gen_random_uuid(), 'Automotores', 'Llantas y accesorios automotrices', NULL);

-- Insertar proveedores/marcas
INSERT INTO suppliers (id, supplier_code, company_name, tax_id, contact_name, email, phone, status, payment_terms, country, city)
VALUES 
  (gen_random_uuid(), 'APP-001', 'Apple', 'APP-COL-001', 'Contacto Apple Colombia', 'contacto@apple.com.co', '+57 1 234 5678', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'SAM-001', 'Samsung', 'SAM-COL-001', 'Contacto Samsung Colombia', 'contacto@samsung.com.co', '+57 1 234 5679', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'HP-001', 'HP', 'HP-COL-001', 'Contacto HP Colombia', 'contacto@hp.com.co', '+57 1 234 5680', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'LG-001', 'LG', 'LG-COL-001', 'Contacto LG Colombia', 'contacto@lg.com.co', '+57 1 234 5681', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'LEN-001', 'Lenovo', 'LEN-COL-001', 'Contacto Lenovo Colombia', 'contacto@lenovo.com.co', '+57 1 234 5682', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'ASU-001', 'Asus', 'ASU-COL-001', 'Contacto Asus Colombia', 'contacto@asus.com.co', '+57 1 234 5683', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'KAL-001', 'Kalley', 'KAL-COL-001', 'Contacto Kalley Colombia', 'contacto@kalley.com.co', '+57 1 234 5684', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'XIA-001', 'Xiaomi', 'XIA-COL-001', 'Contacto Xiaomi Colombia', 'contacto@xiaomi.com.co', '+57 1 234 5685', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'MOT-001', 'Motorola', 'MOT-COL-001', 'Contacto Motorola Colombia', 'contacto@motorola.com.co', '+57 1 234 5686', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'HAC-001', 'Haceb', 'HAC-COL-001', 'Contacto Haceb Colombia', 'contacto@haceb.com.co', '+57 1 234 5687', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'WHI-001', 'Whirlpool', 'WHI-COL-001', 'Contacto Whirlpool Colombia', 'contacto@whirlpool.com.co', '+57 1 234 5688', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'MAB-001', 'Mabe', 'MAB-COL-001', 'Contacto Mabe Colombia', 'contacto@mabe.com.co', '+57 1 234 5689', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'BOS-001', 'Bose', 'BOS-COL-001', 'Contacto Bose Colombia', 'contacto@bose.com.co', '+57 1 234 5690', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'HUA-001', 'Huawei', 'HUA-COL-001', 'Contacto Huawei Colombia', 'contacto@huawei.com.co', '+57 1 234 5691', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'TCL-001', 'TCL', 'TCL-COL-001', 'Contacto TCL Colombia', 'contacto@tcl.com.co', '+57 1 234 5692', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'OST-001', 'Oster', 'OST-COL-001', 'Contacto Oster Colombia', 'contacto@oster.com.co', '+57 1 234 5693', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'SON-001', 'Sony', 'SON-COL-001', 'Contacto Sony Colombia', 'contacto@sony.com.co', '+57 1 234 5694', 'active', 30, 'Colombia', 'Bogotá'),
  (gen_random_uuid(), 'CHA-001', 'Challenger', 'CHA-COL-001', 'Contacto Challenger Colombia', 'contacto@challenger.com.co', '+57 1 234 5695', 'active', 30, 'Colombia', 'Bogotá');

-- Insertar productos (basados en productos reales de alkomprar.com)
INSERT INTO products (id, product_code, name, description, barcode, category_id, supplier_id, purchase_price, sale_price, stock_quantity, min_stock_level, max_stock_level, unit, tax_rate, status, purchase_price_currency, sale_price_currency)
VALUES
  -- Smartwatch y Wearables
  (gen_random_uuid(), 'XIA-SB8-RSA', 'Banda XIAOMI Smart Band 8 Active Rosado', 'Banda inteligente con monitor de actividad', '6941812734308', (SELECT id FROM product_categories WHERE name = 'Smartwatch' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Xiaomi' LIMIT 1), 95000, 119900, 50, 10, 100, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'XIA-REB5-BLK', 'Audífonos REDMI Inalámbricos Bluetooth In Ear Buds 5 Negro', 'Audífonos inalámbricos con cancelación de ruido', '6941812744321', (SELECT id FROM product_categories WHERE name = 'Audio' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Xiaomi' LIMIT 1), 140000, 179900, 30, 10, 100, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Celulares
  (gen_random_uuid(), 'SAM-A55-256', 'Celular SAMSUNG Galaxy A55 5G 256GB Azul', 'Smartphone 5G con 256GB de almacenamiento', 'SAM-A55-256-BL', (SELECT id FROM product_categories WHERE name = 'Celulares' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Samsung' LIMIT 1), 1250000, 1599900, 25, 5, 50, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'XIA-RN13P-256', 'Celular XIAOMI Redmi Note 13 Pro 5G 256GB Negro', 'Smartphone con cámara de 200MP', 'XIA-RN13P-256', (SELECT id FROM product_categories WHERE name = 'Celulares' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Xiaomi' LIMIT 1), 1000000, 1299900, 30, 5, 50, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'APP-IP15PM-256', 'iPhone 15 Pro Max 256GB Titanio Natural', 'iPhone con chip A17 Pro', 'APP-IP15PM-256', (SELECT id FROM product_categories WHERE name = 'Celulares' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Apple' LIMIT 1), 5200000, 6499900, 10, 2, 20, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'MOT-G84-256', 'Celular MOTOROLA Moto G84 5G 256GB Azul', 'Smartphone 5G con pantalla OLED', 'MOT-G84-256', (SELECT id FROM product_categories WHERE name = 'Celulares' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Motorola' LIMIT 1), 780000, 999900, 20, 5, 50, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Computadores
  (gen_random_uuid(), 'HP-15FD-I5-8', 'Portátil HP 15-fd0013la Intel Core i5 8GB 256GB SSD', 'Laptop para productividad', 'HP-15FD-I5-8', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'HP' LIMIT 1), 1500000, 1899900, 15, 5, 30, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'LEN-IP3-R5-16', 'Portátil LENOVO IdeaPad Slim 3 AMD Ryzen 5 16GB 512GB SSD', 'Portátil delgado y potente', 'LEN-IP3-R5-16', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Lenovo' LIMIT 1), 1800000, 2299900, 12, 5, 30, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'ASU-VB15-I7', 'Portátil ASUS VivoBook 15 Intel Core i7 16GB 512GB SSD', 'Laptop de alto rendimiento', 'ASU-VB15-I7', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Asus' LIMIT 1), 2300000, 2899900, 8, 3, 20, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'APP-MBA-M2-256', 'MacBook Air M2 13 256GB Gris Espacial', 'MacBook con chip M2', 'APP-MBA-M2-256', (SELECT id FROM product_categories WHERE name = 'Computadores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Apple' LIMIT 1), 4000000, 4999900, 6, 2, 15, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Televisores
  (gen_random_uuid(), 'SAM-TV55-4K', 'TV SAMSUNG 55 Pulgadas 138cm Crystal UHD 4K Smart TV', 'Smart TV Crystal UHD', 'SAM-TV55-4K', (SELECT id FROM product_categories WHERE name = 'Televisores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Samsung' LIMIT 1), 1400000, 1799900, 20, 5, 40, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'LG-TV65-NC', 'TV LG 65 Pulgadas 164cm NanoCell 4K Smart TV', 'Smart TV con tecnología NanoCell', 'LG-TV65-NC', (SELECT id FROM product_categories WHERE name = 'Televisores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'LG' LIMIT 1), 2400000, 2999900, 10, 3, 25, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'TCL-TV50-QLED', 'TV TCL 50 Pulgadas 127cm QLED 4K Smart TV Google TV', 'Smart TV QLED con Google TV', 'TCL-TV50-QLED', (SELECT id FROM product_categories WHERE name = 'Televisores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'TCL' LIMIT 1), 1150000, 1499900, 15, 5, 30, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'KAL-TV43-FHD', 'TV KALLEY 43 Pulgadas 109cm Full HD Smart TV', 'Smart TV económico', 'KAL-TV43-FHD', (SELECT id FROM product_categories WHERE name = 'Televisores' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Kalley' LIMIT 1), 700000, 899900, 25, 10, 50, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Electrodomésticos
  (gen_random_uuid(), 'HAC-NEV-250', 'Nevera HACEB 250 Litros No Frost', 'Refrigerador No Frost', 'HAC-NEV-250', (SELECT id FROM product_categories WHERE name = 'Electrodomésticos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Haceb' LIMIT 1), 1300000, 1699900, 8, 3, 20, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'WHI-LAV-17', 'Lavadora WHIRLPOOL Carga Superior 17Kg', 'Lavadora automática', 'WHI-LAV-17', (SELECT id FROM product_categories WHERE name = 'Electrodomésticos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Whirlpool' LIMIT 1), 1500000, 1899900, 10, 3, 20, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'MAB-EST-4P', 'Estufa MABE 4 Puestos Gas Natural', 'Estufa a gas', 'MAB-EST-4P', (SELECT id FROM product_categories WHERE name = 'Electrodomésticos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Mabe' LIMIT 1), 780000, 999900, 12, 5, 25, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'KAL-MIC-20', 'Microondas KALLEY 20 Litros 700W', 'Microondas compacto', 'KAL-MIC-20', (SELECT id FROM product_categories WHERE name = 'Electrodomésticos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Kalley' LIMIT 1), 230000, 299900, 30, 10, 60, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'OST-LIC-10V', 'Licuadora OSTER 10 Velocidades 600W', 'Licuadora potente', 'OST-LIC-10V', (SELECT id FROM product_categories WHERE name = 'Electrodomésticos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Oster' LIMIT 1), 190000, 249900, 25, 10, 50, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'KAL-PLA-VAP', 'Plancha KALLEY Vapor Vertical', 'Plancha con función vapor', 'KAL-PLA-VAP', (SELECT id FROM product_categories WHERE name = 'Electrodomésticos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Kalley' LIMIT 1), 140000, 179900, 20, 10, 40, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Audio
  (gen_random_uuid(), 'BOS-SF-BT', 'Parlante BOSE SoundLink Flex Bluetooth Negro', 'Parlante portátil resistente al agua', 'BOS-SF-BT', (SELECT id FROM product_categories WHERE name = 'Audio' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Bose' LIMIT 1), 470000, 599900, 15, 5, 30, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'SAM-BS-B550', 'Barra de Sonido SAMSUNG HW-B550 2.1 Canales', 'Barra de sonido con subwoofer', 'SAM-BS-B550', (SELECT id FROM product_categories WHERE name = 'Audio' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Samsung' LIMIT 1), 620000, 799900, 10, 5, 20, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'SON-WH1000', 'Audífonos SONY WH-1000XM5 Bluetooth Negro', 'Audífonos con cancelación de ruido premium', 'SON-WH1000', (SELECT id FROM product_categories WHERE name = 'Audio' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Sony' LIMIT 1), 1150000, 1499900, 8, 3, 20, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Videojuegos
  (gen_random_uuid(), 'SON-PS5-1TB', 'Consola PlayStation 5 Slim 1TB', 'Consola de videojuegos de última generación', 'SON-PS5-1TB', (SELECT id FROM product_categories WHERE name = 'Videojuegos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Sony' LIMIT 1), 2400000, 2999900, 12, 5, 25, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'SON-DS-WHT', 'Control DualSense PlayStation 5 Blanco', 'Control inalámbrico PS5', 'SON-DS-WHT', (SELECT id FROM product_categories WHERE name = 'Videojuegos' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Sony' LIMIT 1), 260000, 329900, 30, 10, 60, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  -- Deportes
  (gen_random_uuid(), 'CHA-CAM-15', 'Caminadora Eléctrica CHALLENGER 1.5HP', 'Caminadora para ejercicio en casa', 'CHA-CAM-15', (SELECT id FROM product_categories WHERE name = 'Deportes' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Challenger' LIMIT 1), 1000000, 1299900, 5, 2, 15, 'unidad', 19.00, 'active', 'COP', 'COP'),
  
  (gen_random_uuid(), 'KAL-BIC-MAG', 'Bicicleta Estática KALLEY Magnética', 'Bicicleta estática con 8 niveles', 'KAL-BIC-MAG', (SELECT id FROM product_categories WHERE name = 'Deportes' LIMIT 1), (SELECT id FROM suppliers WHERE company_name = 'Kalley' LIMIT 1), 540000, 699900, 8, 3, 20, 'unidad', 19.00, 'active', 'COP', 'COP');

-- Mensaje de confirmación
SELECT 'Datos de Alkomprar importados exitosamente' as status;
SELECT COUNT(*) as total_categorias FROM product_categories;
SELECT COUNT(*) as total_proveedores FROM suppliers;
SELECT COUNT(*) as total_productos FROM products;
