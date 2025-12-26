# Kyros ERP - Sistema de Gestión Empresarial

Sistema ERP completo desarrollado con Next.js 15, Supabase, Tailwind CSS y shadcn/ui.

## Características Principales

### Módulos del Sistema

#### 1. Gestión Comercial
- **Clientes**: CRUD completo, créditos, acuerdos de pago, historial
- **Cotizaciones**: Crear, enviar, convertir a factura
- **Ventas/Facturación**: Facturación electrónica, múltiples monedas, impuestos configurables
- **Devoluciones**: Notas de crédito, analíticas, reportes
- **Pipeline CRM**: Kanban drag & drop, oportunidades, seguimiento
- **Campañas**: Email marketing, templates, métricas
- **Helpdesk**: Sistema de tickets, SLA, base de conocimiento

#### 2. Logística e Inventario
- **Productos**: Catálogo, categorías, precios multi-moneda
- **Inventario**: Stock, Kardex, ajustes, valoración
- **Transferencias**: Entre ubicaciones/bodegas
- **Compras**: Órdenes de compra, recepción de mercancía
- **Proveedores**: Gestión completa, pagos

#### 3. Recursos Humanos
- **Empleados**: Datos personales, contratos, documentos
- **Contratos**: Tipos (indefinido, fijo, obra, aprendizaje)
- **Nómina**: Cálculo automático con legislación colombiana
- **Novedades**: Horas extra, incapacidades, bonificaciones
- **Préstamos**: Control de préstamos y deducciones
- **Liquidaciones**: Cálculo de prestaciones sociales
- **Vacaciones/Permisos**: Solicitudes y aprobaciones
- **Asistencia**: Check-in con geolocalización, turnos

#### 4. Finanzas y Contabilidad
- **Dashboard Financiero**: KPIs, gráficas, indicadores
- **Contabilidad**: Libro diario, libro mayor, balance, estado de resultados
- **Conciliación Bancaria**: Importación de extractos, conciliación automática
- **Cuentas Bancarias**: Multi-banco, multi-moneda
- **Presupuestos**: Creación, seguimiento, alertas
- **Centros de Costo**: Distribución de gastos
- **Tasas de Cambio**: Histórico, actualización automática

#### 5. Sistema de Aprobaciones
- **Workflow configurable**: Reglas por monto, tipo, departamento
- **Multi-nivel**: Aprobaciones en cascada
- **Notificaciones**: Alertas automáticas

#### 6. Configuración y Administración
- **Usuarios y Roles**: Permisos granulares por módulo
- **Monedas**: Multi-moneda con conversión automática
- **Plantillas de Impresión**: Facturas, cotizaciones, recibos personalizables
- **Integraciones**: WhatsApp Business, Email (Resend)
- **Auditoría**: Log completo de cambios

### Características Técnicas

#### Diseño UI/UX
- Estilo SaaS premium inspirado en Stripe, Linear, Notion
- Modo claro/oscuro
- Responsive design
- Animaciones con Framer Motion
- Dashboard personalizable con drag & drop

#### Multilenguaje
- Español (predeterminado)
- Inglés
- Portugués

#### Base de Datos
- 105 tablas en Supabase
- Row Level Security (RLS) configurado
- Vistas materializadas para reportes

## Instalación

### Requisitos
- Node.js 18+
- Cuenta de Supabase

### Pasos

1. Clonar el repositorio
\`\`\`bash
git clone https://github.com/tu-usuario/kyros-erp.git
cd kyros-erp
\`\`\`

2. Instalar dependencias
\`\`\`bash
npm install
\`\`\`

3. Configurar variables de entorno
\`\`\`bash
cp .env.example .env.local
\`\`\`

Editar `.env.local` con las credenciales de Supabase:
\`\`\`
NEXT_PUBLIC_SUPABASE_URL=tu-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
\`\`\`

4. Ejecutar scripts SQL en Supabase
   - Ejecutar todos los scripts en la carpeta `/scripts` en orden numérico

5. Iniciar el servidor de desarrollo
\`\`\`bash
npm run dev
\`\`\`

## Estructura del Proyecto

\`\`\`
kyros-erp/
├── app/
│   ├── auth/                 # Autenticación
│   ├── dashboard/            # Módulos principales
│   │   ├── admin/           # Administración
│   │   ├── approvals/       # Aprobaciones
│   │   ├── attendance/      # Asistencia
│   │   ├── crm/             # CRM y Pipeline
│   │   ├── customers/       # Clientes
│   │   ├── finance/         # Finanzas
│   │   ├── helpdesk/        # Soporte
│   │   ├── hr/              # Recursos Humanos
│   │   ├── inventory/       # Inventario
│   │   ├── products/        # Productos
│   │   ├── purchases/       # Compras
│   │   ├── quotes/          # Cotizaciones
│   │   ├── returns/         # Devoluciones
│   │   ├── sales/           # Ventas
│   │   └── settings/        # Configuración
│   └── api/                  # API Routes
├── components/
│   ├── chatbot/             # Asistente IA
│   ├── crm/                 # Componentes CRM
│   ├── customers/           # Componentes Clientes
│   ├── dashboard/           # Widgets Dashboard
│   ├── finance/             # Componentes Finanzas
│   ├── helpdesk/            # Componentes Soporte
│   ├── hr/                  # Componentes RRHH
│   ├── inventory/           # Componentes Inventario
│   ├── invoices/            # Plantillas Factura
│   ├── layout/              # Layout principal
│   ├── reports/             # Reportes
│   ├── returns/             # Devoluciones
│   └── ui/                  # Componentes UI base
├── hooks/                    # Custom Hooks
├── lib/
│   ├── contexts/            # React Contexts
│   ├── i18n/                # Traducciones
│   ├── pdf/                 # Generación PDF
│   ├── supabase/            # Cliente Supabase
│   └── utils/               # Utilidades
└── scripts/                  # Scripts SQL
\`\`\`

## Scripts SQL Importantes

| Script | Descripción |
|--------|-------------|
| 001-050 | Tablas base del sistema |
| 051-100 | Funciones y triggers |
| 101-118 | RLS Policies |
| 119 | Pipeline y Aprobaciones |
| 120 | Módulos completos (Contabilidad, RRHH, Helpdesk) |
| 121 | Setup final y datos maestros |

## Tecnologías

- **Frontend**: Next.js 15, React 19, TypeScript
- **Estilos**: Tailwind CSS v4, shadcn/ui
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth
- **Animaciones**: Framer Motion
- **Gráficas**: Recharts
- **PDF**: html2canvas, jspdf
- **Email**: Resend
- **IA**: Vercel AI SDK

## Licencia

MIT License - Ver archivo LICENSE para más detalles.

## Soporte

Para soporte técnico, crear un ticket en el módulo de Helpdesk o contactar a soporte@kyros-erp.com
