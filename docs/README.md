# KYROS ERP CRM - Documentación Completa

![Kyros ERP](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-16.0.0-black)
![React](https://img.shields.io/badge/React-19.2.0-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)

## Tabla de Contenidos

1. [Descripción General](#descripción-general)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Stack Tecnológico](#stack-tecnológico)
4. [Instalación y Configuración](#instalación-y-configuración)
5. [Estructura del Proyecto](#estructura-del-proyecto)
6. [Módulos Funcionales](#módulos-funcionales)
7. [Base de Datos](#base-de-datos)
8. [APIs y Servicios](#apis-y-servicios)
9. [Autenticación y Seguridad](#autenticación-y-seguridad)
10. [Guías de Uso](#guías-de-uso)
11. [Integraciones](#integraciones)
12. [Testing y Calidad](#testing-y-calidad)
13. [Deployment](#deployment)
14. [Troubleshooting](#troubleshooting)

---

## Descripción General

**Kyros ERP CRM** es un sistema empresarial completo y moderno diseñado para gestionar todos los aspectos operativos de una empresa, desde ventas e inventario hasta recursos humanos y finanzas.

### Características Principales

- **Sistema Multi-módulo**: 13 módulos funcionales integrados
- **Gestión Completa de Ventas**: Cotizaciones, facturas, pagos, notas de crédito
- **Control de Inventario**: Kardex, movimientos automáticos, alertas de stock
- **Gestión de Compras**: Órdenes de compra, recepción, pagos a proveedores
- **Recursos Humanos**: Empleados, nómina, asistencia
- **Finanzas**: Contabilidad, cuentas bancarias, reportes financieros
- **Asistente de IA**: Chatbot inteligente con acciones automáticas
- **Notificaciones en Tiempo Real**: Sistema completo de alertas
- **Búsqueda Global**: Búsqueda cross-module instantánea
- **Dark Mode**: Tema oscuro completo
- **Reportes Avanzados**: Dashboards interactivos con gráficas
- **Multi-divisa**: Soporte para múltiples monedas con tasas de cambio
- **Plantillas de Impresión**: Personalizables por usuario
- **WhatsApp Integration**: Envío de facturas y notificaciones
- **Email Integration**: Envío automático con Resend

---

## Arquitectura del Sistema

### Diagrama de Arquitectura

\`\`\`
┌─────────────────────────────────────────────────────────┐
│                    Cliente (Browser)                     │
│  Next.js 16 App Router + React 19 + Tailwind CSS v4    │
└─────────────────┬───────────────────────────────────────┘
                  │
                  │ HTTPS
                  │
┌─────────────────▼───────────────────────────────────────┐
│                    Vercel Edge Network                   │
│              (CDN + Serverless Functions)                │
└─────────────────┬───────────────────────────────────────┘
                  │
        ┌─────────┼─────────┐
        │         │         │
        ▼         ▼         ▼
┌───────────┐ ┌────────┐ ┌──────────┐
│ Supabase  │ │ Resend │ │ WhatsApp │
│ PostgreSQL│ │  API   │ │    API   │
│    +      │ └────────┘ └──────────┘
│  Auth     │
└───────────┘
\`\`\`

### Principios de Diseño

1. **Server-First**: Uso extensivo de React Server Components
2. **Type-Safe**: TypeScript + Zod para validación
3. **Row-Level Security**: Todas las tablas protegidas con RLS
4. **Responsive Design**: Mobile-first con Tailwind CSS
5. **Performance**: Optimización con Next.js App Router
6. **Accessibility**: WCAG 2.1 AA compliant

---

## Stack Tecnológico

### Frontend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Next.js** | 16.0.0 | Framework React con SSR/SSG |
| **React** | 19.2.0 | Librería UI |
| **TypeScript** | 5.x | Type safety |
| **Tailwind CSS** | 4.1.9 | Estilos utility-first |
| **shadcn/ui** | Latest | Componentes UI |
| **Radix UI** | Latest | Primitivos accesibles |
| **Recharts** | 2.15.4 | Gráficas interactivas |
| **Lucide React** | 0.454.0 | Iconos |
| **React Hook Form** | 7.60.0 | Gestión de formularios |
| **Zod** | 3.25.76 | Validación de esquemas |
| **next-themes** | 0.4.6 | Dark mode |
| **Sonner** | 1.7.4 | Toast notifications |

### Backend

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **Supabase** | Latest | Base de datos PostgreSQL + Auth |
| **@supabase/ssr** | 0.7.0 | Cliente Supabase para Next.js |
| **Resend** | 4.0.1 | Envío de emails |
| **Vercel AI SDK** | 4.1.0 | Asistente de IA |
| **html2pdf.js** | 0.12.1 | Generación de PDFs |

### DevOps

- **Vercel**: Hosting y deployment
- **GitHub**: Control de versiones
- **Vercel Analytics**: Métricas de uso

---

## Instalación y Configuración

### Prerrequisitos

- Node.js 18.x o superior
- npm, yarn o pnpm
- Cuenta de Supabase
- Cuenta de Resend (opcional, para emails)
- WhatsApp Business API (opcional)

### Paso 1: Clonar el Proyecto

\`\`\`bash
git clone https://github.com/tu-usuario/kyros-erp.git
cd kyros-erp
\`\`\`

### Paso 2: Instalar Dependencias

\`\`\`bash
npm install
# o
yarn install
# o
pnpm install
\`\`\`

### Paso 3: Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

\`\`\`env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key

# Redirección de desarrollo
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000

# Site URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Resend (opcional)
RESEND_API_KEY=re_tu_api_key
RESEND_FROM_EMAIL=noreply@tudominio.com
NEXT_PUBLIC_RESEND_CONFIGURED=true

# WhatsApp (opcional)
WHATSAPP_API_URL=https://graph.facebook.com/v17.0
WHATSAPP_API_KEY=tu_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id
\`\`\`

### Paso 4: Configurar Supabase

1. Crea un nuevo proyecto en [Supabase](https://supabase.com)
2. Ejecuta los scripts SQL de la carpeta `/scripts`:

\`\`\`bash
# Conecta a tu base de datos Supabase y ejecuta:
001_initial_schema.sql
002_add_rls_policies.sql
003_add_triggers.sql
# ... todos los scripts en orden numérico
\`\`\`

3. Configura autenticación:
   - Ve a Authentication > Settings
   - Habilita "Email" provider
   - Configura Email templates si deseas

### Paso 5: Iniciar el Servidor de Desarrollo

\`\`\`bash
npm run dev
\`\`\`

Visita `http://localhost:3000`

### Paso 6: Crear Tu Primera Cuenta

1. Ve a `/auth/signup`
2. Crea una cuenta con email y contraseña
3. Verifica tu email (revisa spam)
4. Inicia sesión en `/auth/login`

---

## Estructura del Proyecto

\`\`\`
kyros-erp/
├── app/                          # Next.js App Router
│   ├── api/                      # API Routes
│   │   ├── ai-assistant/         # Endpoint del asistente IA
│   │   ├── send-invoice/         # Envío de facturas por email
│   │   └── whatsapp/             # WhatsApp API
│   ├── auth/                     # Páginas de autenticación
│   │   ├── login/
│   │   ├── signup/
│   │   └── reset-password/
│   ├── dashboard/                # Módulos del sistema
│   │   ├── attendance/           # Asistencia
│   │   ├── customers/            # Clientes
│   │   ├── finance/              # Finanzas
│   │   ├── hr/                   # Recursos Humanos
│   │   ├── inventory/            # Inventario
│   │   ├── notifications/        # Notificaciones
│   │   ├── payments/             # Pagos
│   │   ├── products/             # Productos
│   │   ├── purchases/            # Compras
│   │   ├── quotes/               # Cotizaciones
│   │   ├── reports/              # Reportes
│   │   ├── sales/                # Ventas
│   │   ├── settings/             # Configuración
│   │   └── supplier-payments/   # Pagos a proveedores
│   ├── layout.tsx                # Layout raíz
│   ├── page.tsx                  # Landing page
│   └── globals.css               # Estilos globales
├── components/                   # Componentes React
│   ├── ai-assistant/             # Componentes del asistente IA
│   ├── customers/                # Componentes de clientes
│   ├── dashboard/                # Componentes del dashboard
│   ├── finance/                  # Componentes financieros
│   ├── hr/                       # Componentes de RRHH
│   ├── invoices/                 # Componentes de facturas
│   ├── layout/                   # Layout components
│   │   ├── header.tsx
│   │   ├── sidebar.tsx
│   │   └── global-search.tsx
│   ├── products/                 # Componentes de productos
│   ├── purchases/                # Componentes de compras
│   ├── quotes/                   # Componentes de cotizaciones
│   ├── supplier-payments/        # Pagos a proveedores
│   └── ui/                       # Componentes UI (shadcn)
├── lib/                          # Utilidades y helpers
│   ├── supabase/
│   │   ├── client.ts             # Cliente Supabase (browser)
│   │   └── server.ts             # Cliente Supabase (server)
│   ├── global-search.ts          # Lógica de búsqueda global
│   ├── print-invoice.ts          # Generación de PDFs
│   ├── theme-provider.tsx        # Proveedor de temas
│   ├── utils.ts                  # Utilidades generales
│   └── whatsapp.ts               # Helpers de WhatsApp
├── hooks/                        # Custom React Hooks
│   ├── use-debounce.ts
│   ├── use-mobile.tsx
│   └── use-toast.ts
├── scripts/                      # Scripts SQL
│   ├── 001_initial_schema.sql
│   ├── 002_add_rls_policies.sql
│   └── ...
├── docs/                         # Documentación
│   ├── README.md                 # Este archivo
│   ├── API.md                    # Documentación de APIs
│   ├── DATABASE.md               # Esquema de BD
│   └── DEPLOYMENT.md             # Guía de deployment
├── middleware.ts                 # Next.js middleware (auth)
├── next.config.mjs               # Configuración Next.js
├── tailwind.config.ts            # Configuración Tailwind
├── tsconfig.json                 # Configuración TypeScript
└── package.json                  # Dependencias
\`\`\`

---

## Módulos Funcionales

### 1. Dashboard Principal

**Ruta**: `/dashboard`

**Funcionalidades**:
- Resumen ejecutivo con KPIs principales
- Gráficas de ventas, ingresos y gastos
- Actividad reciente del sistema
- Alertas de stock bajo
- Facturas pendientes
- Acceso rápido a módulos

**Componentes**:
- `dashboard-stats.tsx`: Tarjetas de estadísticas
- `recent-sales.tsx`: Lista de ventas recientes
- `revenue-chart.tsx`: Gráfica de ingresos

### 2. Clientes

**Ruta**: `/dashboard/customers`

**Funcionalidades**:
- Registro de clientes (natural/jurídico)
- Historial de compras por cliente
- Límite de crédito
- Notas y comentarios
- Vista individual con detalle completo

**Tipos de Cliente**:
- **Natural**: Personas individuales
- **Jurídico**: Empresas/Sociedades

**Campos**:
- Información básica (nombre, email, teléfono)
- Dirección completa
- Información fiscal (Tax ID)
- Términos de pago
- Límite de crédito

### 3. Ventas e Inventario

**Ruta**: `/dashboard/sales`, `/dashboard/inventory`

**Funcionalidades**:
- Creación de facturas de venta
- Gestión de stock en tiempo real
- Kardex de movimientos
- Alertas de stock mínimo/máximo
- Actualización automática en ventas
- Movimientos de ajuste manual

**Estados de Factura**:
- `draft`: Borrador
- `sent`: Enviada
- `paid`: Pagada
- `overdue`: Vencida
- `cancelled`: Cancelada

### 4. Cotizaciones

**Ruta**: `/dashboard/quotes`

**Funcionalidades**:
- Creación de cotizaciones
- Conversión a factura con un clic
- Vigencia de cotización
- Historial de cotizaciones

**Flujo**:
\`\`\`
Cotización → Aprobación Cliente → Conversión a Factura → Pago
\`\`\`

### 5. Compras

**Ruta**: `/dashboard/purchases`

**Funcionalidades**:
- Órdenes de compra a proveedores
- Recepción de mercancía
- Actualización automática de inventario
- Tracking de estado de órdenes

**Estados de Orden**:
- `draft`: Borrador
- `sent`: Enviada a proveedor
- `partial`: Parcialmente recibida
- `received`: Completamente recibida
- `cancelled`: Cancelada

### 6. Pagos a Proveedores

**Ruta**: `/dashboard/supplier-payments`

**Funcionalidades**:
- Registro de pagos a proveedores
- Auto-creación de gastos en finanzas
- Tracking de órdenes pendientes
- Historial de pagos

### 7. Finanzas

**Ruta**: `/dashboard/finance`

**Funcionalidades**:
- Registro de ingresos y gastos
- Cuentas bancarias
- Flujo de caja
- Reportes financieros
- Categorización de gastos

**Categorías de Gastos**:
- Salarios
- Servicios
- Marketing
- Impuestos
- Compras
- Otros

### 8. Recursos Humanos

**Ruta**: `/dashboard/hr`

**Funcionalidades**:
- Gestión de empleados
- Nómina
- Asistencia con geolocalización
- Historial laboral

**Módulo de Asistencia**:
- Check-in/Check-out
- Detección de retrasos
- Justificaciones
- Reportes mensuales

### 9. Reportes

**Ruta**: `/dashboard/reports`

**Funcionalidades**:
- Reportes de ventas por período
- Análisis de gastos
- Estado de inventario
- Rentabilidad por producto
- Gráficas interactivas

### 10. Productos y Categorías

**Ruta**: `/dashboard/products`, `/dashboard/products/categories`

**Funcionalidades**:
- Catálogo de productos
- Categorización jerárquica
- Precios de compra y venta
- Códigos de barras
- Imágenes de productos
- Ubicación en almacén
- Stock mínimo y máximo

### 11. Notificaciones

**Ruta**: `/dashboard/notifications`

**Funcionalidades**:
- Sistema de notificaciones en tiempo real
- Tipos: info, warning, error, success
- Referencias a registros específicos
- Marcado de leído/no leído

**Tipos de Notificaciones**:
- Stock bajo
- Factura vencida
- Nueva orden de compra
- Pago recibido
- Cotización aprobada

### 12. Configuración

**Ruta**: `/dashboard/settings`

**Funcionalidades**:
- Perfil de usuario
- Plantillas de impresión personalizadas
- Configuración de integraciones
- Preferencias de sistema

### 13. Asistente de IA

**Componente**: Botón flotante en todo el dashboard

**Funcionalidades**:
- Registro de productos por texto
- Creación de proveedores
- Registro de clientes
- Búsqueda en inventario
- Reportes de ventas
- Verificación de stock

**Comandos de Ejemplo**:
- "Registra un nuevo producto llamado Laptop HP con precio 1500000"
- "Busca productos con stock bajo"
- "Cuántas ventas tuve esta semana?"
- "Crea un nuevo proveedor llamado Tech Supply"

---

## Base de Datos

### Diagrama de Entidad-Relación Simplificado

\`\`\`
┌───────────┐     ┌──────────────┐     ┌─────────────┐
│ customers │────▶│ sales_invoices│────▶│ sales_items │
└───────────┘     └──────────────┘     └─────────────┘
                         │
                         ▼
                  ┌──────────┐
                  │ payments │
                  └──────────┘

┌───────────┐     ┌──────────────┐     ┌──────────────┐
│ suppliers │────▶│purchase_orders│────▶│purchase_items│
└───────────┘     └──────────────┘     └──────────────┘
      │                  │
      │                  ▼
      │           ┌─────────────────┐
      └──────────▶│supplier_payments│
                  └─────────────────┘

┌──────────┐     ┌──────────────────┐
│ products │────▶│inventory_movements│
└──────────┘     └──────────────────┘
     │
     ▼
┌──────────────────┐
│product_categories│
└──────────────────┘

┌───────────┐     ┌────────────┐     ┌────────────┐
│ employees │────▶│ attendance │     │  payroll   │
└───────────┘     └────────────┘     └────────────┘
\`\`\`

### Tablas Principales (34 Total)

#### Ventas y Clientes
- `customers`: Clientes del negocio
- `sales_invoices`: Facturas de venta
- `sales_invoice_items`: Items de facturas
- `payments`: Pagos de clientes
- `quotes`: Cotizaciones
- `quote_items`: Items de cotizaciones
- `credit_notes`: Notas de crédito
- `credit_note_items`: Items de notas de crédito

#### Compras y Proveedores
- `suppliers`: Proveedores
- `purchase_orders`: Órdenes de compra
- `purchase_order_items`: Items de órdenes
- `supplier_payments`: Pagos a proveedores

#### Inventario
- `products`: Catálogo de productos
- `product_categories`: Categorías de productos
- `inventory_movements`: Movimientos de stock (kardex)

#### Finanzas
- `expenses`: Registro de gastos
- `accounts`: Plan de cuentas contable
- `journal_entries`: Asientos contables
- `journal_entry_lines`: Líneas de asientos
- `currencies`: Monedas
- `exchange_rates`: Tasas de cambio

#### Recursos Humanos
- `employees`: Empleados
- `payroll`: Nómina
- `attendance`: Asistencia

#### Sistema
- `profiles`: Perfiles de usuario (Supabase Auth)
- `roles`: Roles del sistema
- `permissions`: Permisos
- `role_permissions`: Relación roles-permisos
- `user_roles`: Roles asignados a usuarios
- `notifications`: Notificaciones
- `audit_log`: Log de auditoría
- `saved_filters`: Filtros guardados por usuario
- `print_templates`: Plantillas de impresión
- `approval_rules`: Reglas de aprobación

### Row Level Security (RLS)

Todas las tablas tienen RLS habilitado. Políticas principales:

\`\`\`sql
-- Ejemplo: Clientes
CREATE POLICY "Authenticated users can view customers"
ON customers FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert customers"
ON customers FOR INSERT
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update customers"
ON customers FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can delete customers"
ON customers FOR DELETE
TO authenticated
USING (true);
\`\`\`

### Triggers Automáticos

#### 1. Actualización de Stock en Ventas

\`\`\`sql
CREATE OR REPLACE FUNCTION update_stock_on_sale()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity - NEW.quantity
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
\`\`\`

#### 2. Creación de Movimientos de Inventario

Automáticamente crea registros en `inventory_movements` cuando hay ventas o compras.

#### 3. Actualización de Totales de Factura

Recalcula automáticamente subtotales, impuestos y totales.

---

## APIs y Servicios

### API Routes

#### 1. `/api/ai-assistant` (POST)

**Descripción**: Endpoint del asistente de IA con tools

**Request**:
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

**Response**: Stream de texto con AI SDK

**Tools Disponibles**:
- `createProduct`: Crear productos
- `createSupplier`: Crear proveedores
- `createCustomer`: Crear clientes
- `searchInventory`: Buscar en inventario
- `getStockStatus`: Ver estado de stock
- `getSalesReport`: Reportes de ventas
- `listCategories`: Listar categorías
- `listSuppliers`: Listar proveedores

#### 2. `/api/send-invoice` (POST)

**Descripción**: Enviar factura por email usando Resend

**Request**:
\`\`\`json
{
  "invoiceId": "uuid-de-factura",
  "recipientEmail": "cliente@example.com",
  "recipientName": "Juan Pérez",
  "message": "Mensaje opcional"
}
\`\`\`

**Response**:
\`\`\`json
{
  "success": true,
  "messageId": "resend-message-id"
}
\`\`\`

#### 3. `/api/whatsapp/send-message` (POST)

**Descripción**: Enviar mensajes por WhatsApp Business API

**Request**:
\`\`\`json
{
  "to": "+573001234567",
  "message": "Su factura #INV-001 ha sido generada"
}
\`\`\`

**Response**:
\`\`\`json
{
  "success": true,
  "messageId": "wamid.xyz..."
}
\`\`\`

### Servicios Externos

#### Supabase

**Funciones**:
- Base de datos PostgreSQL
- Autenticación de usuarios
- Row Level Security
- Realtime subscriptions (opcional)

**Cliente Browser**:
\`\`\`typescript
import { createBrowserClient } from '@/lib/supabase/client'

const supabase = createBrowserClient()
const { data, error } = await supabase
  .from('customers')
  .select('*')
\`\`\`

**Cliente Server**:
\`\`\`typescript
import { createServerClient } from '@/lib/supabase/server'

const supabase = await createServerClient()
const { data, error } = await supabase
  .from('customers')
  .select('*')
\`\`\`

#### Resend

**Configuración**:
\`\`\`typescript
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

await resend.emails.send({
  from: 'Kyros ERP <noreply@tudominio.com>',
  to: 'cliente@example.com',
  subject: 'Tu factura',
  html: '<p>Contenido del email</p>'
})
\`\`\`

#### WhatsApp Business API

**Configuración**:
\`\`\`typescript
const response = await fetch(
  `${process.env.WHATSAPP_API_URL}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.WHATSAPP_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: phoneNumber,
      text: { body: message }
    })
  }
)
\`\`\`

---

## Autenticación y Seguridad

### Flujo de Autenticación

\`\`\`
Usuario → Signup/Login → Supabase Auth → JWT Token → Middleware → Dashboard
\`\`\`

### Middleware

**Archivo**: `middleware.ts`

Protege todas las rutas `/dashboard/*` y refresca tokens automáticamente:

\`\`\`typescript
export async function middleware(request: NextRequest) {
  const { supabase, response } = await updateSession(request)
  
  // Verificar usuario
  const { data: { user }, error } = await supabase.auth.getUser()
  
  // Redirigir si no autenticado
  if (!user && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }
  
  return response
}
\`\`\`

### Roles y Permisos

**Roles del Sistema**:
- `admin`: Acceso total
- `manager`: Gestión sin eliminación
- `user`: Acceso limitado
- `viewer`: Solo lectura

**Permisos por Módulo**:
- `customers:read`
- `customers:create`
- `customers:update`
- `customers:delete`
- `sales:read`
- `sales:create`
- etc...

### Best Practices de Seguridad

1. Todas las queries usan RLS
2. Validación con Zod en formularios
3. Sanitización de inputs
4. Tokens JWT con expiración
5. HTTPS en producción
6. Variables de entorno para secrets
7. No exponer API keys en cliente

---

## Guías de Uso

### Crear una Nueva Venta

1. Ve a **Dashboard > Ventas > Nueva Venta**
2. Selecciona el cliente
3. Agrega productos:
   - Escribe el nombre del producto
   - Define cantidad
   - El precio se autocompleta
4. Revisa subtotal, impuestos y total
5. Agrega notas si es necesario
6. Clic en **Crear Factura**
7. La factura se guarda y el stock se actualiza automáticamente

### Convertir Cotización a Factura

1. Ve a **Dashboard > Cotizaciones**
2. Abre una cotización aprobada
3. Clic en **Convertir a Factura**
4. Se crea la factura automáticamente con los mismos datos
5. El stock se descuenta en ese momento

### Registrar Pago

1. Ve a **Dashboard > Ventas**
2. Abre una factura pendiente
3. Clic en **Registrar Pago**
4. Ingresa:
   - Monto del pago
   - Método de pago
   - Fecha
   - Referencia (opcional)
5. El sistema actualiza el estado de pago automáticamente

### Recibir Orden de Compra

1. Ve a **Dashboard > Compras**
2. Abre una orden "Enviada"
3. Clic en **Recibir Mercancía**
4. Confirma las cantidades recibidas
5. El sistema:
   - Actualiza el stock
   - Crea movimientos de inventario
   - Cambia estado a "Recibida"

### Usar el Asistente de IA

1. Clic en el botón flotante (icono de bot)
2. Escribe tu solicitud en lenguaje natural:
   - "Registra un nuevo producto: Mouse inalámbrico Logitech, precio 45000"
   - "Busca productos con stock bajo"
   - "Cuántas ventas tuve esta semana?"
3. El asistente:
   - Procesa tu solicitud
   - Pide información faltante
   - Ejecuta la acción
   - Confirma el resultado

---

## Integraciones

### Configurar Resend

1. Crea cuenta en [resend.com](https://resend.com)
2. Obtén tu API Key en el dashboard
3. Verifica tu dominio (opcional pero recomendado):
   - Agrega registros DNS (SPF, DKIM)
   - Espera verificación
4. Agrega variables de entorno:
   \`\`\`env
   RESEND_API_KEY=re_tu_key
   RESEND_FROM_EMAIL=noreply@tudominio.com
   NEXT_PUBLIC_RESEND_CONFIGURED=true
   \`\`\`
5. Prueba envío desde **Dashboard > Configuración > Integraciones**

### Configurar WhatsApp Business

1. Crea cuenta en [Meta for Developers](https://developers.facebook.com)
2. Crea una App de WhatsApp Business
3. Obtén:
   - Access Token
   - Phone Number ID
4. Agrega variables de entorno:
   \`\`\`env
   WHATSAPP_API_URL=https://graph.facebook.com/v17.0
   WHATSAPP_API_KEY=tu_access_token
   WHATSAPP_PHONE_NUMBER_ID=tu_phone_id
   \`\`\`
5. Verifica números de prueba
6. Solicita aprobación para producción

### Configurar Vercel Analytics

Ya está incluido en el proyecto:

\`\`\`typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
\`\`\`

---

## Testing y Calidad

### Recomendaciones de Testing

#### Unit Tests (Recomendado)

\`\`\`bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
\`\`\`

Ejemplo de test:
\`\`\`typescript
import { render, screen } from '@testing-library/react'
import DashboardStats from '@/components/dashboard/dashboard-stats'

describe('DashboardStats', () => {
  it('renders stats correctly', () => {
    render(<DashboardStats revenue={1000000} />)
    expect(screen.getByText('$1,000,000 COP')).toBeInTheDocument()
  })
})
\`\`\`

#### E2E Tests (Recomendado)

\`\`\`bash
npm install --save-dev playwright
\`\`\`

Ejemplo:
\`\`\`typescript
import { test, expect } from '@playwright/test'

test('create new customer', async ({ page }) => {
  await page.goto('/dashboard/customers/new')
  await page.fill('[name="company_name"]', 'Test Company')
  await page.click('button[type="submit"]')
  await expect(page).toHaveURL(/customers/)
})
\`\`\`

### Linting

\`\`\`bash
npm run lint
\`\`\`

Configuración en `.eslintrc.json`

---

## Deployment

### Deploy en Vercel

#### Opción 1: Deploy desde v0

1. Clic en **Publish** en la esquina superior derecha
2. Conecta tu proyecto a Vercel
3. Agrega variables de entorno
4. Deploy automático

#### Opción 2: Deploy Manual

1. Conecta tu repositorio GitHub a Vercel
2. Importa el proyecto en [vercel.com](https://vercel.com)
3. Configura variables de entorno
4. Deploy

#### Variables de Entorno en Vercel

En el dashboard de Vercel, agrega:

\`\`\`
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
NEXT_PUBLIC_SITE_URL
RESEND_API_KEY
RESEND_FROM_EMAIL
NEXT_PUBLIC_RESEND_CONFIGURED
WHATSAPP_API_URL
WHATSAPP_API_KEY
WHATSAPP_PHONE_NUMBER_ID
\`\`\`

#### Configurar Dominio Personalizado

1. Ve a Project Settings > Domains
2. Agrega tu dominio
3. Configura DNS:
   - Tipo A → 76.76.21.21
   - Tipo CNAME → cname.vercel-dns.com

### Deploy en Otros Servicios

El proyecto es compatible con cualquier hosting que soporte Next.js:
- AWS Amplify
- Netlify
- Railway
- Render

---

## Troubleshooting

### Error: "API key is invalid" (Resend)

**Solución**:
1. Verifica que la API key esté correcta
2. Asegúrate de que empiece con `re_`
3. Regenera la key si es necesario
4. Verifica que esté en las variables de entorno

### Error: PDF con color OKLCH

**Solución**:
Ya está solucionado en `lib/print-invoice.ts` con conversión automática a hex.

### Error: "Cannot read properties of null"

**Solución**:
Agrega verificaciones de datos:
\`\`\`typescript
if (!invoice) return <div>Loading...</div>
\`\`\`

### Stock Negativo

**Solución**:
Agrega validación en el formulario:
\`\`\`typescript
if (product.stock_quantity < quantity) {
  toast.error('Stock insuficiente')
  return
}
\`\`\`

### WhatsApp no envía mensajes

**Solución**:
1. Verifica que el número esté en formato internacional: +573001234567
2. Confirma que el token no haya expirado
3. Verifica que el número esté verificado en Meta
4. Revisa los logs de la API

### Supabase RLS bloquea queries

**Solución**:
1. Verifica que el usuario esté autenticado
2. Revisa las políticas RLS en el dashboard de Supabase
3. Usa `service_role_key` solo en server-side si necesitas bypass

---

## Roadmap y Mejoras Futuras

### Corto Plazo (1-3 meses)

- [ ] Testing automatizado completo
- [ ] Documentación de API con Swagger
- [ ] Optimización de queries con índices
- [ ] Caché con SWR
- [ ] Rate limiting en APIs

### Mediano Plazo (3-6 meses)

- [ ] Aplicación móvil (React Native)
- [ ] Sincronización offline
- [ ] Reportes PDF automáticos por email
- [ ] Integración con POS
- [ ] Multi-tenant (múltiples empresas)

### Largo Plazo (6-12 meses)

- [ ] Análisis predictivo con ML
- [ ] Integración con bancos (Open Banking)
- [ ] Marketplace de plugins
- [ ] API pública para terceros
- [ ] Internacionalización completa (i18n)

---

## Contribuciones

### Cómo Contribuir

1. Fork el repositorio
2. Crea una rama: `git checkout -b feature/nueva-funcionalidad`
3. Commit: `git commit -m 'Add nueva funcionalidad'`
4. Push: `git push origin feature/nueva-funcionalidad`
5. Abre un Pull Request

### Guía de Estilo

- Usa TypeScript para type safety
- Componentes funcionales con hooks
- Nombres en inglés para código, español para UI
- Comentarios en español
- ESLint + Prettier

---

## Licencia

Proyecto propietario - Todos los derechos reservados.

---

## Soporte

Para soporte técnico:
- Email: soporte@kyroserp.com
- Documentación: [docs.kyroserp.com](https://docs.kyroserp.com)
- GitHub Issues: [github.com/usuario/kyros-erp/issues](https://github.com)

---

## Créditos

**Desarrollado por**: Tu Nombre/Empresa
**Powered by**:
- Vercel
- Supabase
- Next.js
- React
- shadcn/ui

**Versión**: 1.0.0
**Última actualización**: Enero 2025

---

*Esta documentación se actualiza continuamente. Última revisión: 2025-01-13*
