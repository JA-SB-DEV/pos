# Kyros ERP - Esquema de Base de Datos

## Diagrama ER Completo

\`\`\`mermaid
erDiagram
    customers ||--o{ sales_invoices : "compra"
    customers ||--o{ quotes : "solicita"
    sales_invoices ||--|{ sales_invoice_items : "contiene"
    sales_invoices ||--o{ payments : "paga"
    sales_invoices ||--o{ credit_notes : "genera"
    quotes ||--|{ quote_items : "contiene"
    quotes ||--o| sales_invoices : "convierte"
    products ||--o{ sales_invoice_items : "vendido"
    products ||--o{ purchase_order_items : "comprado"
    products ||--o{ inventory_movements : "movimiento"
    products }o--|| product_categories : "pertenece"
    products }o--|| suppliers : "suministrado"
    suppliers ||--o{ purchase_orders : "recibe"
    suppliers ||--o{ supplier_payments : "pago"
    purchase_orders ||--|{ purchase_order_items : "contiene"
    employees ||--o{ payroll : "recibe"
    employees ||--o{ attendance : "registra"
\`\`\`

## Tablas Detalladas

### 1. customers

Almacena información de clientes.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| customer_type | text | 'natural' o 'business' |
| customer_code | text | Código auto-generado |
| company_name | text | Nombre de empresa (si es business) |
| contact_name | text | Nombre de contacto |
| email | text | Email |
| phone | text | Teléfono fijo |
| mobile | text | Teléfono móvil |
| tax_id | text | NIT/RUT |
| address | text | Dirección |
| city | text | Ciudad |
| state | text | Departamento |
| postal_code | text | Código postal |
| country | text | País |
| website | text | Sitio web |
| credit_limit | numeric | Límite de crédito |
| payment_terms | integer | Días de crédito |
| status | text | 'active' o 'inactive' |
| notes | text | Notas |
| created_at | timestamp | Fecha creación |
| updated_at | timestamp | Fecha actualización |
| created_by | uuid FK → profiles | Creador |

**Índices**:
- `idx_customers_code` en customer_code
- `idx_customers_email` en email
- `idx_customers_status` en status

---

### 2. products

Catálogo de productos.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| product_code | text | Código SKU |
| name | text | Nombre |
| description | text | Descripción |
| category_id | uuid FK → product_categories | Categoría |
| supplier_id | uuid FK → suppliers | Proveedor |
| barcode | text | Código de barras |
| unit | text | Unidad (pza, kg, etc) |
| purchase_price | numeric | Precio de compra |
| purchase_price_currency | text | Moneda compra |
| sale_price | numeric | Precio de venta |
| sale_price_currency | text | Moneda venta |
| tax_rate | numeric | Tasa de impuesto |
| stock_quantity | integer | Stock actual |
| min_stock_level | integer | Stock mínimo |
| max_stock_level | integer | Stock máximo |
| location | text | Ubicación en almacén |
| image_url | text | URL imagen |
| status | text | 'active' o 'inactive' |
| created_at | timestamp | Fecha creación |
| updated_at | timestamp | Fecha actualización |
| created_by | uuid FK → profiles | Creador |

**Índices**:
- `idx_products_code` en product_code
- `idx_products_barcode` en barcode
- `idx_products_category` en category_id
- `idx_products_stock` en stock_quantity

**Constraints**:
\`\`\`sql
CHECK (stock_quantity >= 0)
CHECK (min_stock_level >= 0)
CHECK (sale_price >= 0)
\`\`\`

---

### 3. sales_invoices

Facturas de venta.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| invoice_number | text UNIQUE | Número factura |
| invoice_date | date | Fecha factura |
| due_date | date | Fecha vencimiento |
| customer_id | uuid FK → customers | Cliente |
| subtotal | numeric | Subtotal |
| tax_amount | numeric | Impuestos |
| discount_amount | numeric | Descuento |
| total_amount | numeric | Total |
| paid_amount | numeric | Monto pagado |
| currency_code | text | Código moneda |
| payment_status | text | Estado pago |
| payment_method | text | Método pago |
| status | text | Estado factura |
| notes | text | Notas |
| created_at | timestamp | Fecha creación |
| updated_at | timestamp | Fecha actualización |
| created_by | uuid FK → profiles | Creador |

**Estados de payment_status**:
- `pending`: Pendiente
- `partial`: Pago parcial
- `paid`: Pagada
- `overdue`: Vencida

**Estados de status**:
- `draft`: Borrador
- `sent`: Enviada
- `paid`: Pagada
- `cancelled`: Cancelada

**Índices**:
- `idx_invoices_number` en invoice_number
- `idx_invoices_customer` en customer_id
- `idx_invoices_date` en invoice_date DESC
- `idx_invoices_status` en status, payment_status

---

### 4. inventory_movements

Kardex de movimientos de inventario.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| product_id | uuid FK → products | Producto |
| movement_type | text | Tipo movimiento |
| quantity | integer | Cantidad |
| previous_stock | integer | Stock anterior |
| new_stock | integer | Stock nuevo |
| unit_cost | numeric | Costo unitario |
| reference_type | text | Tipo referencia |
| reference_id | uuid | ID referencia |
| notes | text | Notas |
| created_at | timestamp | Fecha movimiento |
| created_by | uuid FK → profiles | Usuario |

**Tipos de movement_type**:
- `sale`: Venta
- `purchase`: Compra
- `adjustment`: Ajuste
- `return`: Devolución
- `transfer`: Transferencia

**Índices**:
- `idx_movements_product` en product_id, created_at DESC
- `idx_movements_reference` en reference_type, reference_id

---

### 5. purchase_orders

Órdenes de compra.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| order_number | text UNIQUE | Número orden |
| order_date | date | Fecha orden |
| expected_date | date | Fecha esperada |
| received_date | date | Fecha recepción |
| supplier_id | uuid FK → suppliers | Proveedor |
| subtotal | numeric | Subtotal |
| tax_amount | numeric | Impuestos |
| total_amount | numeric | Total |
| paid_amount | numeric | Monto pagado |
| currency_code | text | Código moneda |
| payment_status | text | Estado pago |
| status | text | Estado orden |
| notes | text | Notas |
| created_at | timestamp | Fecha creación |
| updated_at | timestamp | Fecha actualización |
| created_by | uuid FK → profiles | Creador |

**Estados**:
- `draft`: Borrador
- `sent`: Enviada
- `partial`: Recibida parcial
- `received`: Recibida completa
- `cancelled`: Cancelada

---

### 6. employees

Empleados.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| employee_code | text UNIQUE | Código empleado |
| first_name | text | Nombre |
| last_name | text | Apellido |
| email | text | Email |
| phone | text | Teléfono |
| date_of_birth | date | Fecha nacimiento |
| hire_date | date | Fecha contratación |
| termination_date | date | Fecha terminación |
| position | text | Cargo |
| department | text | Departamento |
| employment_type | text | Tipo empleo |
| salary | numeric | Salario |
| tax_id | text | Cédula/NIT |
| social_security | text | Seguridad social |
| bank_account | text | Cuenta bancaria |
| address | text | Dirección |
| emergency_contact | text | Contacto emergencia |
| emergency_phone | text | Teléfono emergencia |
| status | text | Estado |
| notes | text | Notas |
| created_at | timestamp | Fecha creación |
| updated_at | timestamp | Fecha actualización |

---

### 7. attendance

Asistencia de empleados.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| employee_id | uuid FK → employees | Empleado |
| date | date | Fecha |
| check_in | time | Hora entrada |
| check_out | time | Hora salida |
| status | text | Estado |
| is_late | boolean | Llegó tarde |
| minutes_late | integer | Minutos tarde |
| justification | text | Justificación |
| location_latitude | numeric | Latitud |
| location_longitude | numeric | Longitud |
| attachment_url | text | URL adjunto |
| notes | text | Notas |
| created_at | timestamp | Fecha registro |

**Estados**:
- `present`: Presente
- `absent`: Ausente
- `late`: Tarde
- `leave`: Permiso
- `holiday`: Festivo

---

### 8. notifications

Sistema de notificaciones.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| user_id | uuid FK → profiles | Usuario destino |
| type | text | Tipo notificación |
| title | text | Título |
| message | text | Mensaje |
| reference_type | text | Tipo referencia |
| reference_id | uuid | ID referencia |
| is_read | boolean | Leída |
| read_at | timestamp | Fecha lectura |
| created_at | timestamp | Fecha creación |

**Tipos**:
- `info`: Información
- `warning`: Advertencia
- `error`: Error
- `success`: Éxito
- `stock_alert`: Alerta stock
- `payment_due`: Pago vencido

---

### 9. audit_log

Registro de auditoría.

| Campo | Tipo | Descripción |
|-------|------|-------------|
| id | uuid PK | Identificador único |
| table_name | text | Tabla afectada |
| record_id | uuid | ID registro |
| action | text | Acción |
| old_values | jsonb | Valores anteriores |
| new_values | jsonb | Valores nuevos |
| user_id | uuid FK → profiles | Usuario |
| ip_address | text | IP |
| user_agent | text | User agent |
| created_at | timestamp | Fecha |

**Acciones**:
- `INSERT`
- `UPDATE`
- `DELETE`

---

## Triggers

### 1. update_stock_on_sale

Actualiza stock automáticamente al crear items de factura.

\`\`\`sql
CREATE OR REPLACE FUNCTION update_stock_on_sale()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity - NEW.quantity,
      updated_at = NOW()
  WHERE id = NEW.product_id;
  
  INSERT INTO inventory_movements (
    product_id,
    movement_type,
    quantity,
    previous_stock,
    new_stock,
    reference_type,
    reference_id,
    created_by
  )
  SELECT
    p.id,
    'sale',
    NEW.quantity,
    p.stock_quantity + NEW.quantity,
    p.stock_quantity,
    'sales_invoice',
    NEW.invoice_id,
    (SELECT created_by FROM sales_invoices WHERE id = NEW.invoice_id)
  FROM products p
  WHERE p.id = NEW.product_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_stock_on_sale
AFTER INSERT ON sales_invoice_items
FOR EACH ROW
EXECUTE FUNCTION update_stock_on_sale();
\`\`\`

### 2. create_audit_log

Registra cambios en todas las tablas.

\`\`\`sql
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_log (
    table_name,
    record_id,
    action,
    old_values,
    new_values,
    user_id
  )
  VALUES (
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    CASE WHEN TG_OP != 'INSERT' THEN row_to_json(OLD) END,
    CASE WHEN TG_OP != 'DELETE' THEN row_to_json(NEW) END,
    auth.uid()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
\`\`\`

---

## Funciones Útiles

### Obtener Stock Bajo

\`\`\`sql
CREATE OR REPLACE FUNCTION get_low_stock_products()
RETURNS TABLE (
  product_id uuid,
  product_name text,
  current_stock integer,
  min_stock integer
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.name,
    p.stock_quantity,
    p.min_stock_level
  FROM products p
  WHERE p.stock_quantity <= p.min_stock_level
    AND p.status = 'active'
  ORDER BY (p.stock_quantity::float / NULLIF(p.min_stock_level, 0)) ASC;
END;
$$ LANGUAGE plpgsql;
\`\`\`

### Calcular Total de Ventas

\`\`\`sql
CREATE OR REPLACE FUNCTION get_sales_total(
  start_date date,
  end_date date
)
RETURNS numeric AS $$
BEGIN
  RETURN (
    SELECT COALESCE(SUM(total_amount), 0)
    FROM sales_invoices
    WHERE invoice_date BETWEEN start_date AND end_date
      AND status != 'cancelled'
  );
END;
$$ LANGUAGE plpgsql;
\`\`\`

---

*Documentación de Base de Datos v1.0 - Última actualización: 2025-01-13*
