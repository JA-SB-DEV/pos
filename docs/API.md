# Kyros ERP - Documentación de API

## Tabla de Contenidos

1. [Autenticación](#autenticación)
2. [Endpoints](#endpoints)
3. [Modelos de Datos](#modelos-de-datos)
4. [Códigos de Error](#códigos-de-error)
5. [Rate Limiting](#rate-limiting)
6. [Ejemplos](#ejemplos)

---

## Autenticación

Todas las APIs requieren autenticación con JWT token de Supabase.

### Headers Requeridos

\`\`\`http
Authorization: Bearer <supabase-jwt-token>
Content-Type: application/json
\`\`\`

### Obtener Token

\`\`\`typescript
import { createBrowserClient } from '@/lib/supabase/client'

const supabase = createBrowserClient()
const { data: { session } } = await supabase.auth.getSession()
const token = session?.access_token
\`\`\`

---

## Endpoints

### 1. AI Assistant

#### POST `/api/ai-assistant`

Interactúa con el asistente de IA para ejecutar acciones en el sistema.

**Request Body**:
\`\`\`json
{
  "messages": [
    {
      "role": "user",
      "content": "Registra un nuevo producto llamado Mouse Logitech"
    }
  ]
}
\`\`\`

**Response**: Server-Sent Events (Stream)

**Tools Disponibles**:

##### createProduct
\`\`\`typescript
{
  name: string
  sku?: string
  category: string
  price: number
  stock: number
  supplier?: string
}
\`\`\`

##### createSupplier
\`\`\`typescript
{
  company_name: string
  contact_name: string
  email: string
  phone?: string
}
\`\`\`

##### createCustomer
\`\`\`typescript
{
  customer_type: 'natural' | 'business'
  name: string
  email: string
  phone?: string
}
\`\`\`

##### searchInventory
\`\`\`typescript
{
  query: string
}
\`\`\`

##### getStockStatus
\`\`\`typescript
{
  product_name?: string
}
\`\`\`

##### getSalesReport
\`\`\`typescript
{
  period: 'today' | 'week' | 'month'
}
\`\`\`

**Ejemplo**:
\`\`\`typescript
const response = await fetch('/api/ai-assistant', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    messages: [
      { role: 'user', content: 'Busca productos con stock bajo' }
    ]
  })
})

const reader = response.body.getReader()
// Leer stream...
\`\`\`

---

### 2. Send Invoice Email

#### POST `/api/send-invoice`

Envía una factura por email usando Resend.

**Request Body**:
\`\`\`json
{
  "invoiceId": "uuid-de-la-factura",
  "recipientEmail": "cliente@example.com",
  "recipientName": "Juan Pérez",
  "message": "Mensaje personalizado (opcional)"
}
\`\`\`

**Success Response** (200):
\`\`\`json
{
  "success": true,
  "messageId": "abc123-message-id",
  "message": "Factura enviada exitosamente"
}
\`\`\`

**Error Response** (400/500):
\`\`\`json
{
  "success": false,
  "error": "Descripción del error",
  "details": "Detalles técnicos"
}
\`\`\`

**Validaciones**:
- `invoiceId`: UUID válido y debe existir
- `recipientEmail`: Email válido
- `recipientName`: Mínimo 2 caracteres
- `RESEND_API_KEY`: Debe estar configurada

**Ejemplo**:
\`\`\`typescript
const response = await fetch('/api/send-invoice', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    invoiceId: 'abc-123',
    recipientEmail: 'cliente@example.com',
    recipientName: 'Juan Pérez',
    message: 'Gracias por su compra'
  })
})

const data = await response.json()
\`\`\`

---

### 3. WhatsApp Send Message

#### POST `/api/whatsapp/send-message`

Envía mensajes por WhatsApp Business API.

**Request Body**:
\`\`\`json
{
  "to": "+573001234567",
  "message": "Tu factura #INV-001 está lista"
}
\`\`\`

**Success Response** (200):
\`\`\`json
{
  "success": true,
  "messageId": "wamid.HBgNNTczMDA5MDQ2MTcwFQIAERgSRjQxQ0M4RTFFNjNCMzY0OTMA",
  "status": "sent"
}
\`\`\`

**Error Response** (400/500):
\`\`\`json
{
  "success": false,
  "error": "Número de teléfono inválido",
  "details": "El número debe incluir código de país"
}
\`\`\`

**Validaciones**:
- `to`: Formato internacional con + (ej: +573001234567)
- `message`: No vacío, máximo 4096 caracteres
- Variables de entorno configuradas

**Ejemplo**:
\`\`\`typescript
const response = await fetch('/api/whatsapp/send-message', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    to: '+573001234567',
    message: 'Hola, tu pedido está listo'
  })
})

const data = await response.json()
\`\`\`

---

## Modelos de Datos

### Customer

\`\`\`typescript
interface Customer {
  id: string
  customer_type: 'natural' | 'business'
  customer_code: string
  company_name?: string
  contact_name: string
  email: string
  phone?: string
  mobile?: string
  tax_id?: string
  address?: string
  city?: string
  state?: string
  postal_code?: string
  country?: string
  website?: string
  credit_limit?: number
  payment_terms?: number
  status: 'active' | 'inactive'
  notes?: string
  created_at: string
  updated_at: string
  created_by: string
}
\`\`\`

### Product

\`\`\`typescript
interface Product {
  id: string
  product_code: string
  name: string
  description?: string
  category_id?: string
  supplier_id?: string
  barcode?: string
  unit: string
  purchase_price: number
  purchase_price_currency: string
  sale_price: number
  sale_price_currency: string
  tax_rate: number
  stock_quantity: number
  min_stock_level?: number
  max_stock_level?: number
  location?: string
  image_url?: string
  status: 'active' | 'inactive'
  created_at: string
  updated_at: string
  created_by: string
}
\`\`\`

### Sales Invoice

\`\`\`typescript
interface SalesInvoice {
  id: string
  invoice_number: string
  invoice_date: string
  due_date: string
  customer_id: string
  subtotal: number
  tax_amount: number
  discount_amount: number
  total_amount: number
  paid_amount: number
  currency_code: string
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
  payment_method?: string
  status: 'draft' | 'sent' | 'paid' | 'cancelled'
  notes?: string
  created_at: string
  updated_at: string
  created_by: string
}
\`\`\`

### Purchase Order

\`\`\`typescript
interface PurchaseOrder {
  id: string
  order_number: string
  order_date: string
  expected_date?: string
  received_date?: string
  supplier_id: string
  subtotal: number
  tax_amount: number
  total_amount: number
  paid_amount: number
  currency_code: string
  payment_status: 'pending' | 'partial' | 'paid'
  status: 'draft' | 'sent' | 'partial' | 'received' | 'cancelled'
  notes?: string
  created_at: string
  updated_at: string
  created_by: string
}
\`\`\`

---

## Códigos de Error

| Código | Significado |
|--------|------------|
| 200 | Success |
| 400 | Bad Request - Validación fallida |
| 401 | Unauthorized - Token inválido |
| 403 | Forbidden - Sin permisos |
| 404 | Not Found - Recurso no encontrado |
| 429 | Too Many Requests - Rate limit excedido |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

### Estructura de Error

\`\`\`json
{
  "success": false,
  "error": "Mensaje de error",
  "code": "ERROR_CODE",
  "details": "Detalles adicionales"
}
\`\`\`

---

## Rate Limiting

Actualmente no implementado. Recomendaciones:

- 100 requests por minuto por IP
- 1000 requests por hora por usuario

---

## Ejemplos Completos

### Crear Producto con IA

\`\`\`typescript
async function createProductWithAI() {
  const response = await fetch('/api/ai-assistant', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      messages: [
        {
          role: 'user',
          content: 'Registra un nuevo producto: Teclado mecánico Corsair K70, precio 350000, stock 10'
        }
      ]
    })
  })

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    console.log(decoder.decode(value))
  }
}
\`\`\`

### Enviar Factura por Email y WhatsApp

\`\`\`typescript
async function sendInvoice(invoiceId: string) {
  // Enviar por email
  const emailResponse = await fetch('/api/send-invoice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      invoiceId,
      recipientEmail: 'cliente@example.com',
      recipientName: 'Juan Pérez'
    })
  })

  const emailData = await emailResponse.json()
  console.log('Email:', emailData)

  // Enviar por WhatsApp
  const whatsappResponse = await fetch('/api/whatsapp/send-message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: '+573001234567',
      message: `Hola Juan, tu factura #INV-001 está lista. Revisa tu email.`
    })
  })

  const whatsappData = await whatsappResponse.json()
  console.log('WhatsApp:', whatsappData)
}
\`\`\`

---

*Documentación de API v1.0 - Última actualización: 2025-01-13*
