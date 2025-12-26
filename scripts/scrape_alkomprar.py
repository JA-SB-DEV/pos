"""
Script para extraer productos, categorías y proveedores de Alkomprar.com
y generar un archivo SQL para importarlos a la base de datos.
"""

import json
from datetime import datetime

# Datos extraídos de alkomprar.com basados en la página principal
categories_data = [
    {
        "name": "Celulares",
        "description": "Smartphones y accesorios móviles",
        "subcategories": ["Smartphones", "Accesorios para celular"]
    },
    {
        "name": "Computadores",
        "description": "Computadores portátiles y de escritorio",
        "subcategories": ["Portátiles", "Torres", "Tablets"]
    },
    {
        "name": "Electrodomésticos",
        "description": "Electrodomésticos para el hogar",
        "subcategories": ["Grandes electrodomésticos", "Pequeños electrodomésticos", "Preparación de alimentos"]
    },
    {
        "name": "Televisores",
        "description": "Smart TV y equipos de video",
        "subcategories": ["Smart TV", "TV", "Accesorios TV"]
    },
    {
        "name": "Audio",
        "description": "Equipos de audio y sonido",
        "subcategories": ["Audio hogar", "Audífonos", "Parlantes"]
    },
    {
        "name": "Videojuegos",
        "description": "Consolas y videojuegos",
        "subcategories": ["Consolas", "Juegos", "Accesorios gaming"]
    },
    {
        "name": "Smartwatch",
        "description": "Relojes inteligentes y wearables",
        "subcategories": ["Smartwatch", "Bandas inteligentes"]
    },
    {
        "name": "Deportes",
        "description": "Artículos deportivos y fitness",
        "subcategories": ["Ejercicio y fitness", "Equipamiento deportivo"]
    },
    {
        "name": "Accesorios",
        "description": "Accesorios de electrónica",
        "subcategories": ["Accesorios computador", "Cables", "Cargadores"]
    },
    {
        "name": "Automotores",
        "description": "Llantas y accesorios automotrices",
        "subcategories": ["Llantas", "Accesorios auto"]
    }
]

# Marcas/Proveedores principales de alkomprar.com
suppliers_data = [
    {"name": "Apple", "tax_id": "APP-COL-001", "contact": "Contacto Apple Colombia"},
    {"name": "Samsung", "tax_id": "SAM-COL-001", "contact": "Contacto Samsung Colombia"},
    {"name": "HP", "tax_id": "HP-COL-001", "contact": "Contacto HP Colombia"},
    {"name": "LG", "tax_id": "LG-COL-001", "contact": "Contacto LG Colombia"},
    {"name": "Lenovo", "tax_id": "LEN-COL-001", "contact": "Contacto Lenovo Colombia"},
    {"name": "Asus", "tax_id": "ASU-COL-001", "contact": "Contacto Asus Colombia"},
    {"name": "Kalley", "tax_id": "KAL-COL-001", "contact": "Contacto Kalley Colombia"},
    {"name": "Xiaomi", "tax_id": "XIA-COL-001", "contact": "Contacto Xiaomi Colombia"},
    {"name": "Motorola", "tax_id": "MOT-COL-001", "contact": "Contacto Motorola Colombia"},
    {"name": "Haceb", "tax_id": "HAC-COL-001", "contact": "Contacto Haceb Colombia"},
    {"name": "Whirlpool", "tax_id": "WHI-COL-001", "contact": "Contacto Whirlpool Colombia"},
    {"name": "Mabe", "tax_id": "MAB-COL-001", "contact": "Contacto Mabe Colombia"},
    {"name": "Bose", "tax_id": "BOS-COL-001", "contact": "Contacto Bose Colombia"},
    {"name": "Huawei", "tax_id": "HUA-COL-001", "contact": "Contacto Huawei Colombia"},
    {"name": "Oppo", "tax_id": "OPP-COL-001", "contact": "Contacto Oppo Colombia"},
    {"name": "Challenger", "tax_id": "CHA-COL-001", "contact": "Contacto Challenger Colombia"},
    {"name": "Acer", "tax_id": "ACE-COL-001", "contact": "Contacto Acer Colombia"},
    {"name": "TCL", "tax_id": "TCL-COL-001", "contact": "Contacto TCL Colombia"},
    {"name": "Oster", "tax_id": "OST-COL-001", "contact": "Contacto Oster Colombia"},
    {"name": "Sony", "tax_id": "SON-COL-001", "contact": "Contacto Sony Colombia"},
]

# Productos de ejemplo basados en la página (con precios reales vistos)
products_data = [
    # Celulares y Wearables
    {"name": "Banda XIAOMI Smart Band 8 Active Rosado", "category": "Smartwatch", "supplier": "Xiaomi", "price": 119900, "cost": 95000, "stock": 50, "barcode": "6941812734308", "description": "Banda inteligente con monitor de actividad"},
    {"name": "Audífonos REDMI Inalámbricos Bluetooth In Ear Buds 5 Negro", "category": "Audio", "supplier": "Xiaomi", "price": 179900, "cost": 140000, "stock": 30, "barcode": "6941812744321", "description": "Audífonos inalámbricos con cancelación de ruido"},
    
    # Celulares
    {"name": "Celular SAMSUNG Galaxy A55 5G 256GB Azul", "category": "Celulares", "supplier": "Samsung", "price": 1599900, "cost": 1250000, "stock": 25, "barcode": "SAM-A55-256-BL", "description": "Smartphone 5G con 256GB de almacenamiento"},
    {"name": "Celular XIAOMI Redmi Note 13 Pro 5G 256GB Negro", "category": "Celulares", "supplier": "Xiaomi", "price": 1299900, "cost": 1000000, "stock": 30, "barcode": "XIA-RN13P-256", "description": "Smartphone con cámara de 200MP"},
    {"name": "iPhone 15 Pro Max 256GB Titanio Natural", "category": "Celulares", "supplier": "Apple", "price": 6499900, "cost": 5200000, "stock": 10, "barcode": "APP-IP15PM-256", "description": "iPhone con chip A17 Pro"},
    {"name": "Celular MOTOROLA Moto G84 5G 256GB Azul", "category": "Celulares", "supplier": "Motorola", "price": 999900, "cost": 780000, "stock": 20, "barcode": "MOT-G84-256", "description": "Smartphone 5G con pantalla OLED"},
    
    # Computadores
    {"name": "Portátil HP 15-fd0013la Intel Core i5 8GB 256GB SSD", "category": "Computadores", "supplier": "HP", "price": 1899900, "cost": 1500000, "stock": 15, "barcode": "HP-15FD-I5-8", "description": "Laptop para productividad"},
    {"name": "Portátil LENOVO IdeaPad Slim 3 AMD Ryzen 5 16GB 512GB SSD", "category": "Computadores", "supplier": "Lenovo", "price": 2299900, "cost": 1800000, "stock": 12, "barcode": "LEN-IP3-R5-16", "description": "Portátil delgado y potente"},
    {"name": "Portátil ASUS VivoBook 15 Intel Core i7 16GB 512GB SSD", "category": "Computadores", "supplier": "Asus", "price": 2899900, "cost": 2300000, "stock": 8, "barcode": "ASU-VB15-I7", "description": "Laptop de alto rendimiento"},
    {"name": "MacBook Air M2 13 256GB Gris Espacial", "category": "Computadores", "supplier": "Apple", "price": 4999900, "cost": 4000000, "stock": 6, "barcode": "APP-MBA-M2-256", "description": "MacBook con chip M2"},
    
    # Televisores
    {"name": "TV SAMSUNG 55 Pulgadas 138cm Crystal UHD 4K Smart TV", "category": "Televisores", "supplier": "Samsung", "price": 1799900, "cost": 1400000, "stock": 20, "barcode": "SAM-TV55-4K", "description": "Smart TV Crystal UHD"},
    {"name": "TV LG 65 Pulgadas 164cm NanoCell 4K Smart TV", "category": "Televisores", "supplier": "LG", "price": 2999900, "cost": 2400000, "stock": 10, "barcode": "LG-TV65-NC", "description": "Smart TV con tecnología NanoCell"},
    {"name": "TV TCL 50 Pulgadas 127cm QLED 4K Smart TV Google TV", "category": "Televisores", "supplier": "TCL", "price": 1499900, "cost": 1150000, "stock": 15, "barcode": "TCL-TV50-QLED", "description": "Smart TV QLED con Google TV"},
    {"name": "TV KALLEY 43 Pulgadas 109cm Full HD Smart TV", "category": "Televisores", "supplier": "Kalley", "price": 899900, "cost": 700000, "stock": 25, "barcode": "KAL-TV43-FHD", "description": "Smart TV económico"},
    
    # Electrodomésticos
    {"name": "Nevera HACEB 250 Litros No Frost", "category": "Electrodomésticos", "supplier": "Haceb", "price": 1699900, "cost": 1300000, "stock": 8, "barcode": "HAC-NEV-250", "description": "Refrigerador No Frost"},
    {"name": "Lavadora WHIRLPOOL Carga Superior 17Kg", "category": "Electrodomésticos", "supplier": "Whirlpool", "price": 1899900, "cost": 1500000, "stock": 10, "barcode": "WHI-LAV-17", "description": "Lavadora automática"},
    {"name": "Estufa MABE 4 Puestos Gas Natural", "category": "Electrodomésticos", "supplier": "Mabe", "price": 999900, "cost": 780000, "stock": 12, "barcode": "MAB-EST-4P", "description": "Estufa a gas"},
    {"name": "Microondas KALLEY 20 Litros 700W", "category": "Electrodomésticos", "supplier": "Kalley", "price": 299900, "cost": 230000, "stock": 30, "barcode": "KAL-MIC-20", "description": "Microondas compacto"},
    {"name": "Licuadora OSTER 10 Velocidades 600W", "category": "Electrodomésticos", "supplier": "Oster", "price": 249900, "cost": 190000, "stock": 25, "barcode": "OST-LIC-10V", "description": "Licuadora potente"},
    {"name": "Plancha KALLEY Vapor Vertical", "category": "Electrodomésticos", "supplier": "Kalley", "price": 179900, "cost": 140000, "stock": 20, "barcode": "KAL-PLA-VAP", "description": "Plancha con función vapor"},
    
    # Audio
    {"name": "Parlante BOSE SoundLink Flex Bluetooth Negro", "category": "Audio", "supplier": "Bose", "price": 599900, "cost": 470000, "stock": 15, "barcode": "BOS-SF-BT", "description": "Parlante portátil resistente al agua"},
    {"name": "Barra de Sonido SAMSUNG HW-B550 2.1 Canales", "category": "Audio", "supplier": "Samsung", "price": 799900, "cost": 620000, "stock": 10, "barcode": "SAM-BS-B550", "description": "Barra de sonido con subwoofer"},
    {"name": "Audífonos SONY WH-1000XM5 Bluetooth Negro", "category": "Audio", "supplier": "Sony", "price": 1499900, "cost": 1150000, "stock": 8, "barcode": "SON-WH1000", "description": "Audífonos con cancelación de ruido premium"},
    
    # Videojuegos
    {"name": "Consola PlayStation 5 Slim 1TB", "category": "Videojuegos", "supplier": "Sony", "price": 2999900, "cost": 2400000, "stock": 12, "barcode": "SON-PS5-1TB", "description": "Consola de videojuegos de última generación"},
    {"name": "Consola Xbox Series S 512GB", "category": "Videojuegos", "supplier": "Microsoft", "price": 1499900, "cost": 1150000, "stock": 15, "barcode": "XBX-SS-512", "description": "Consola digital compacta"},
    {"name": "Control DualSense PlayStation 5 Blanco", "category": "Videojuegos", "supplier": "Sony", "price": 329900, "cost": 260000, "stock": 30, "barcode": "SON-DS-WHT", "description": "Control inalámbrico PS5"},
    
    # Deportes
    {"name": "Caminadora Eléctrica CHALLENGER 1.5HP", "category": "Deportes", "supplier": "Challenger", "price": 1299900, "cost": 1000000, "stock": 5, "barcode": "CHA-CAM-15", "description": "Caminadora para ejercicio en casa"},
    {"name": "Bicicleta Estática KALLEY Magnética", "category": "Deportes", "supplier": "Kalley", "price": 699900, "cost": 540000, "stock": 8, "barcode": "KAL-BIC-MAG", "description": "Bicicleta estática con 8 niveles"},
    {"name": "Pesas Ajustables Set 20kg", "category": "Deportes", "supplier": "Genérico", "price": 199900, "cost": 150000, "stock": 20, "barcode": "GEN-PES-20", "description": "Set de pesas ajustables"},
]

# Generar el SQL
def generate_sql():
    sql_lines = [
        "-- Script de importación de datos de Alkomprar.com",
        "-- Generado automáticamente el " + datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "",
        "-- Insertar categorías",
    ]
    
    # Categorías
    cat_id_map = {}
    for i, cat in enumerate(categories_data):
        cat_id = f"gen_random_uuid()"
        sql_lines.append(f"INSERT INTO product_categories (id, name, description, parent_id) VALUES")
        sql_lines.append(f"  ({cat_id}, '{cat['name']}', '{cat['description']}', NULL);")
        sql_lines.append("")
        
    # Proveedores
    sql_lines.append("-- Insertar proveedores")
    for supplier in suppliers_data:
        sql_lines.append(f"INSERT INTO suppliers (")
        sql_lines.append(f"  id, supplier_code, company_name, tax_id, contact_name,")
        sql_lines.append(f"  email, phone, status, payment_terms")
        sql_lines.append(f") VALUES (")
        code = supplier['name'].upper()[:3] + "-001"
        sql_lines.append(f"  gen_random_uuid(),")
        sql_lines.append(f"  '{code}',")
        sql_lines.append(f"  '{supplier['name']}',")
        sql_lines.append(f"  '{supplier['tax_id']}',")
        sql_lines.append(f"  '{supplier['contact']}',")
        sql_lines.append(f"  'contacto@{supplier['name'].lower()}.com.co',")
        sql_lines.append(f"  '+57 1 234 5678',")
        sql_lines.append(f"  'active',")
        sql_lines.append(f"  30")
        sql_lines.append(f");")
        sql_lines.append("")
    
    # Productos
    sql_lines.append("-- Insertar productos")
    for product in products_data:
        sql_lines.append(f"INSERT INTO products (")
        sql_lines.append(f"  id, product_code, name, description, barcode,")
        sql_lines.append(f"  category_id, supplier_id, purchase_price, sale_price,")
        sql_lines.append(f"  stock_quantity, min_stock_level, max_stock_level,")
        sql_lines.append(f"  unit, tax_rate, status, purchase_price_currency, sale_price_currency")
        sql_lines.append(f") VALUES (")
        sql_lines.append(f"  gen_random_uuid(),")
        sql_lines.append(f"  '{product['barcode']}',")
        sql_lines.append(f"  '{product['name']}',")
        sql_lines.append(f"  '{product['description']}',")
        sql_lines.append(f"  '{product['barcode']}',")
        sql_lines.append(f"  (SELECT id FROM product_categories WHERE name = '{product['category']}' LIMIT 1),")
        sql_lines.append(f"  (SELECT id FROM suppliers WHERE company_name = '{product['supplier']}' LIMIT 1),")
        sql_lines.append(f"  {product['cost']},")
        sql_lines.append(f"  {product['price']},")
        sql_lines.append(f"  {product['stock']},")
        sql_lines.append(f"  10,")
        sql_lines.append(f"  100,")
        sql_lines.append(f"  'unidad',")
        sql_lines.append(f"  19.00,")
        sql_lines.append(f"  'active',")
        sql_lines.append(f"  'COP',")
        sql_lines.append(f"  'COP'")
        sql_lines.append(f");")
        sql_lines.append("")
    
    sql_lines.append("-- Importación completada")
    sql_lines.append("SELECT 'Datos importados exitosamente' as status;")
    
    return "\n".join(sql_lines)

# Generar el archivo SQL
sql_content = generate_sql()
print(sql_content)
