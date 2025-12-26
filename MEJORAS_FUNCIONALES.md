# Mejoras Funcionales Implementadas - Kyros ERP

Este documento detalla las nuevas funcionalidades agregadas al sistema para completar los requerimientos operativos avanzados.

## 1. Transferencias entre Bodegas
**Ubicación:** `Inventario > Transferencias`
Permite mover productos entre diferentes sedes o bodegas manteniendo el rastro del movimiento.

- **Creación:** Selecciona bodega origen, destino y agrega múltiples productos.
- **Proceso:** Al crear la transferencia, el sistema automáticamente:
  - Crea un registro de la transferencia.
  - Registra el movimiento de salida (resta stock) en la bodega origen (lógico).
  - Registra el movimiento de entrada (suma stock) en la bodega destino (lógico).
  - *Nota: Requiere que la tabla de productos soporte stock por ubicación o que el movimiento quede registrado en el historial para auditoría.*

**Archivos clave:**
- `app/dashboard/inventory/transfers/page.tsx`
- `app/dashboard/inventory/transfers/new/page.tsx`
- `scripts/113_functional_improvements.sql`

## 2. Valorización de Inventario Real
**Ubicación:** `Inventario > Valorización`
Reporte financiero en tiempo real del valor de tu inventario.

- **Métricas:**
  - **Costo Total:** Valor del inventario basado en precio de compra.
  - **Valor Venta:** Valor proyectado a precio de venta público.
  - **Utilidad Potencial:** Ganancia estimada si se vende todo el stock.
- **Detalle:** Tabla detallada por producto con sus valores unitarios y totales.

**Archivos clave:**
- `app/dashboard/inventory/valuation/page.tsx`
- Vista SQL `inventory_valuation` en `scripts/113_functional_improvements.sql`

## 3. Configuración de Empresa (Logo/NIT)
**Ubicación:** `Configuración > Plantillas de Impresión`
Centraliza la información de la empresa para que aparezca automáticamente en reportes y facturas.

- **Datos:** Nombre, NIT/RUT, Dirección, Teléfono, Email, Sitio Web.
- **Personalización:** Logo, Colores de marca, Marca de agua.
- **Uso:** Estos datos se usan al generar PDFs de facturas y reportes.

**Archivos clave:**
- `app/dashboard/settings/print-templates/page.tsx` (Mejorado)

## 4. Envío de Emails Masivos (Campañas)
**Ubicación:** `CRM > Campañas`
Sistema para enviar correos electrónicos a todos tus clientes o segmentos.

- **Funcionalidad:**
  - Crear campaña con Asunto y Mensaje (soporta HTML básico).
  - Seleccionar audiencia (Todos los clientes activos).
  - Envío a través de la integración con **Resend**.
  - Historial de campañas enviadas.
- **Requisitos:** Requiere configurar la variable de entorno `RESEND_API_KEY`.

**Archivos clave:**
- `app/dashboard/crm/campaigns/page.tsx`
- `app/dashboard/crm/campaigns/new/page.tsx`
- `app/api/crm/campaigns/send/route.ts`
- `scripts/114_crm_bulk_email.sql`

---

### Instrucciones de Activación
Para que estas mejoras funcionen correctamente, ejecuta los siguientes scripts SQL en tu base de datos Supabase:

1. `scripts/113_functional_improvements.sql` (Crea tablas de transferencias y vista de valorización)
2. `scripts/114_crm_bulk_email.sql` (Actualiza tabla de campañas para emails)
