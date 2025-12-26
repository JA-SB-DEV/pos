export type ModuleHelpContent = {
  title: string
  description: string
  sections: {
    title: string
    content: string
    steps?: string[]
  }[]
  tips?: string[]
}

export const moduleHelpContent: Record<string, ModuleHelpContent> = {
  dashboard: {
    title: "Panel de Control",
    description:
      "El dashboard es el centro de comando de tu ERP donde visualizas las métricas más importantes de tu negocio en tiempo real.",
    sections: [
      {
        title: "¿Qué puedes hacer aquí?",
        content: "El dashboard te muestra un resumen ejecutivo de tu negocio con:",
        steps: [
          "Métricas principales: ventas del mes, facturas pendientes, productos en stock y empleados activos",
          "Gráficas de ventas mensuales con tendencias",
          "Ventas recientes con detalles de clientes y montos",
          "Análisis de cuentas por cobrar y por pagar",
          "Actividad reciente del sistema",
        ],
      },
      {
        title: "Conversión de Moneda",
        content:
          "En la esquina superior derecha puedes seleccionar una moneda (USD o CNY) para ver los equivalentes de todos los montos. Los valores siempre se muestran en COP con el equivalente en la moneda seleccionada.",
      },
      {
        title: "Actualizaciones en Tiempo Real",
        content:
          "El dashboard se actualiza automáticamente cada 30-60 segundos. También detecta cambios en facturas, pagos y gastos para refrescar la información instantáneamente.",
      },
    ],
    tips: [
      "Los indicadores con flechas verdes/rojas muestran el cambio porcentual respecto al mes anterior",
      "Haz clic en cualquier venta reciente para ver los detalles completos de la factura",
      "El análisis de cuentas te ayuda a identificar qué clientes te deben dinero y cuánto debes a proveedores",
    ],
  },

  customers: {
    title: "Gestión de Clientes",
    description:
      "Administra tu base de clientes tanto personas naturales como empresas (personas jurídicas) con toda su información comercial y fiscal.",
    sections: [
      {
        title: "Tipos de Cliente",
        content: "Puedes registrar dos tipos de clientes:",
        steps: ["Persona Natural: Individuos con cédula de ciudadanía", "Persona Jurídica: Empresas con NIT"],
      },
      {
        title: "Crear un Cliente",
        content: "Para registrar un nuevo cliente:",
        steps: [
          "Haz clic en 'Nuevo Cliente' en la esquina superior derecha",
          "Selecciona el tipo de cliente (Natural o Jurídico)",
          "Completa la información requerida: nombre/razón social, documento, email, teléfono",
          "Agrega la dirección de facturación",
          "Si es persona jurídica, ingresa el representante legal",
          "Guarda el cliente",
        ],
      },
      {
        title: "Ver Detalles del Cliente",
        content:
          "Haz clic en cualquier cliente de la tabla para ver su perfil completo con historial de facturas, total facturado y estado de pagos.",
      },
      {
        title: "Buscar y Filtrar",
        content:
          "Utiliza la barra de búsqueda para encontrar clientes por nombre, documento, email o teléfono. Los resultados se filtran en tiempo real.",
      },
    ],
    tips: [
      "Mantén actualizado el email y teléfono de tus clientes para enviarles facturas automáticamente",
      "El historial de facturas te permite identificar a tus mejores clientes",
      "Puedes editar la información del cliente desde su perfil",
    ],
  },

  sales: {
    title: "Ventas y Facturación",
    description:
      "Gestiona todo el ciclo de ventas desde la creación de facturas hasta el cobro de pagos. Sistema completo con soporte multi-moneda.",
    sections: [
      {
        title: "Crear una Factura",
        content: "Para generar una nueva factura de venta:",
        steps: [
          "Haz clic en 'Nueva Factura'",
          "Selecciona el cliente (o créalo si no existe)",
          "Elige la moneda de la factura (COP, USD, CNY)",
          "Agrega productos uno por uno seleccionándolos del catálogo",
          "Ajusta las cantidades y precios si es necesario",
          "Revisa el subtotal, IVA y total",
          "Selecciona la fecha de vencimiento del pago",
          "Guarda la factura",
        ],
      },
      {
        title: "Estados de Factura",
        content: "Las facturas pueden tener diferentes estados:",
        steps: [
          "Borrador: Factura creada pero no enviada",
          "Enviada: Factura enviada al cliente",
          "Pagada: Pago recibido completamente",
          "Parcial: Pago parcial recibido",
          "Vencida: Pasó la fecha de vencimiento sin pagar",
          "Cancelada: Factura anulada",
        ],
      },
      {
        title: "Enviar Factura",
        content:
          "Desde el detalle de la factura puedes enviarla por email o WhatsApp. El sistema generará un PDF profesional con toda la información.",
      },
      {
        title: "Registrar Pagos",
        content:
          "Para registrar un pago recibido, ve al detalle de la factura y haz clic en 'Registrar Pago'. Indica el monto, método y fecha del pago.",
      },
      {
        title: "Convertir desde Cotización",
        content: "Puedes crear facturas directamente desde cotizaciones aprobadas con un solo clic.",
      },
    ],
    tips: [
      "El número de factura se genera automáticamente de forma secuencial",
      "El stock de productos se descuenta automáticamente al crear la factura",
      "Si eliges una moneda extranjera, verás el equivalente en COP en tiempo real",
      "Puedes imprimir o descargar el PDF de la factura en cualquier momento",
    ],
  },

  quotes: {
    title: "Cotizaciones",
    description:
      "Genera cotizaciones profesionales para tus clientes. Conviértelas en facturas con un clic cuando sean aprobadas.",
    sections: [
      {
        title: "Crear una Cotización",
        content: "Para crear una cotización:",
        steps: [
          "Haz clic en 'Nueva Cotización'",
          "Selecciona el cliente",
          "Agrega los productos con sus cantidades y precios",
          "Establece la fecha de validez de la cotización",
          "Agrega notas o condiciones especiales",
          "Guarda la cotización",
        ],
      },
      {
        title: "Estados de Cotización",
        content: "Las cotizaciones pueden estar en los siguientes estados:",
        steps: [
          "Borrador: En proceso de creación",
          "Enviada: Enviada al cliente para revisión",
          "Aprobada: Cliente aceptó la cotización",
          "Rechazada: Cliente rechazó la cotización",
          "Expirada: Pasó la fecha de validez",
          "Convertida: Ya se convirtió en factura",
        ],
      },
      {
        title: "Convertir en Factura",
        content:
          "Cuando una cotización sea aprobada, haz clic en 'Convertir a Factura' desde el detalle. Esto creará automáticamente una factura con todos los productos y datos de la cotización.",
      },
    ],
    tips: [
      "Establece fechas de validez realistas para tus cotizaciones",
      "Puedes duplicar cotizaciones existentes para crear nuevas más rápidamente",
      "El sistema te notifica cuando una cotización está próxima a expirar",
    ],
  },

  products: {
    title: "Gestión de Productos",
    description:
      "Administra tu catálogo de productos con control de inventario, precios, categorías y movimientos de stock.",
    sections: [
      {
        title: "Crear un Producto",
        content: "Para agregar un nuevo producto al catálogo:",
        steps: [
          "Haz clic en 'Nuevo Producto'",
          "Ingresa el SKU (código único del producto)",
          "Escribe el nombre y descripción",
          "Establece el precio de venta",
          "Ingresa el stock inicial (cantidad en inventario)",
          "Define el stock mínimo para alertas",
          "Selecciona la categoría",
          "Asigna el proveedor principal",
          "Guarda el producto",
        ],
      },
      {
        title: "Categorías de Productos",
        content:
          "Organiza tus productos en categorías para facilitar la búsqueda. Ve a 'Categorías' en el menú para crear, editar o eliminar categorías.",
      },
      {
        title: "Control de Stock",
        content: "El sistema actualiza automáticamente el stock cuando:",
        steps: [
          "Creas una factura de venta (descuenta stock)",
          "Recibes una orden de compra (aumenta stock)",
          "Registras un ajuste manual de inventario",
        ],
      },
      {
        title: "Alertas de Stock Bajo",
        content:
          "Cuando un producto alcanza su stock mínimo, el sistema te notifica para que realices un pedido al proveedor.",
      },
    ],
    tips: [
      "Usa SKUs descriptivos para identificar productos fácilmente",
      "Revisa el kardex de inventario para ver el historial de movimientos de cada producto",
      "Actualiza los precios regularmente según tus costos",
      "Asocia cada producto con un proveedor para agilizar las compras",
    ],
  },

  inventory: {
    title: "Control de Inventario",
    description: "Monitorea tu inventario en tiempo real con kardex detallado, movimientos y alertas de stock bajo.",
    sections: [
      {
        title: "Vista de Inventario",
        content:
          "La tabla principal muestra todos tus productos con stock actual, stock mínimo y valor total del inventario.",
      },
      {
        title: "Kardex de Inventario",
        content: "El kardex es un registro histórico de todos los movimientos de cada producto:",
        steps: [
          "Entradas: Compras a proveedores, ajustes positivos",
          "Salidas: Ventas a clientes, ajustes negativos",
          "Saldo: Stock disponible después de cada movimiento",
        ],
      },
      {
        title: "Realizar Ajustes de Inventario",
        content: "Para corregir diferencias en el stock:",
        steps: [
          "Selecciona el producto",
          "Haz clic en 'Ajustar Inventario'",
          "Elige el tipo: Entrada (suma) o Salida (resta)",
          "Ingresa la cantidad y el motivo",
          "Guarda el ajuste",
        ],
      },
      {
        title: "Alertas de Stock Bajo",
        content:
          "Los productos con stock por debajo del mínimo se destacan en rojo. Genera órdenes de compra para reponerlos.",
      },
    ],
    tips: [
      "Realiza conteos físicos periódicos y ajusta el sistema si hay diferencias",
      "Usa el kardex para auditar movimientos y detectar errores",
      "Mantén stocks de seguridad para productos de alta rotación",
      "Configura stocks mínimos realistas según tu demanda",
    ],
  },

  purchases: {
    title: "Compras y Proveedores",
    description: "Gestiona órdenes de compra a proveedores, recepción de mercancía y control de pagos pendientes.",
    sections: [
      {
        title: "Crear una Orden de Compra",
        content: "Para realizar un pedido a un proveedor:",
        steps: [
          "Haz clic en 'Nueva Orden de Compra'",
          "Selecciona el proveedor",
          "Agrega los productos con cantidades y precios de compra",
          "Establece la fecha esperada de entrega",
          "Guarda la orden",
        ],
      },
      {
        title: "Estados de Orden de Compra",
        content: "Las órdenes tienen diferentes estados:",
        steps: [
          "Pendiente: Orden creada, esperando envío del proveedor",
          "Enviada: Proveedor confirmó el envío",
          "Recibida: Mercancía recibida y verificada",
          "Cancelada: Orden anulada",
        ],
      },
      {
        title: "Recibir Mercancía",
        content:
          "Cuando recibas los productos, cambia el estado a 'Recibida'. El stock se actualizará automáticamente con las cantidades recibidas.",
      },
      {
        title: "Gestionar Proveedores",
        content:
          "Ve a 'Proveedores' para crear, editar o ver el historial de compras con cada proveedor. Mantén actualizada su información de contacto.",
      },
    ],
    tips: [
      "Compara precios entre proveedores antes de generar la orden",
      "Verifica que los precios de compra sean menores a los precios de venta",
      "Registra los pagos a proveedores en el módulo 'Pagos a Proveedores'",
      "El historial de compras te ayuda a negociar mejores precios",
    ],
  },

  supplier_payments: {
    title: "Pagos a Proveedores",
    description: "Registra y controla los pagos que realizas a tus proveedores por órdenes de compra y servicios.",
    sections: [
      {
        title: "Registrar un Pago",
        content: "Para registrar un pago a un proveedor:",
        steps: [
          "Haz clic en 'Nuevo Pago'",
          "Selecciona el proveedor",
          "Elige la orden de compra que estás pagando",
          "Ingresa el monto del pago",
          "Selecciona el método de pago (efectivo, transferencia, cheque)",
          "Indica si este pago debe crear un gasto automáticamente",
          "Selecciona la categoría del gasto",
          "Guarda el pago",
        ],
      },
      {
        title: "Auto-creación de Gastos",
        content:
          "Al marcar la opción 'Crear gasto automáticamente', el sistema registrará este pago en el módulo de Finanzas como un gasto con la categoría seleccionada.",
      },
      {
        title: "Pagos Pendientes",
        content:
          "La sección de pagos pendientes muestra todas las órdenes de compra recibidas que aún no están completamente pagadas, con el saldo pendiente.",
      },
      {
        title: "Notificaciones por WhatsApp",
        content: "Puedes enviar comprobantes de pago a tus proveedores por WhatsApp directamente desde el sistema.",
      },
    ],
    tips: [
      "Lleva un registro detallado de todos los pagos para reconciliar con extractos bancarios",
      "Usa la auto-creación de gastos para mantener sincronizadas las finanzas",
      "Verifica que el saldo pendiente coincida con lo que realmente debes",
      "Programa pagos recurrentes si tienes proveedores fijos",
    ],
  },

  payments: {
    title: "Registro de Pagos",
    description: "Controla todos los pagos recibidos de clientes por facturas de venta.",
    sections: [
      {
        title: "Registrar un Pago Recibido",
        content: "Para registrar un pago de un cliente:",
        steps: [
          "Desde la lista de pagos, haz clic en 'Nuevo Pago'",
          "O desde el detalle de una factura, haz clic en 'Registrar Pago'",
          "Selecciona la factura que está siendo pagada",
          "Ingresa el monto recibido",
          "Selecciona el método de pago",
          "Indica la fecha del pago",
          "Agrega notas si es necesario",
          "Guarda el pago",
        ],
      },
      {
        title: "Pagos Parciales",
        content:
          "Si un cliente paga solo una parte de la factura, el sistema actualiza el estado a 'Parcial' y muestra el saldo pendiente.",
      },
      {
        title: "Métodos de Pago",
        content:
          "Puedes registrar pagos en efectivo, transferencia bancaria, tarjeta de crédito/débito, cheque u otros métodos.",
      },
      {
        title: "Historial de Pagos",
        content: "En el detalle de cada factura puedes ver todos los pagos recibidos con fechas y montos.",
      },
    ],
    tips: [
      "Registra los pagos el mismo día que los recibes para mantener la información actualizada",
      "Concilia los pagos con tus extractos bancarios regularmente",
      "Si un cliente paga varias facturas juntas, regístralas individualmente",
      "Puedes exportar el historial de pagos para reportes contables",
    ],
  },

  finance: {
    title: "Finanzas",
    description: "Control financiero completo con cuentas bancarias, ingresos, gastos y flujo de caja de tu negocio.",
    sections: [
      {
        title: "Cuentas Bancarias",
        content: "Registra todas tus cuentas bancarias y de efectivo. Para cada cuenta puedes:",
        steps: [
          "Agregar saldo inicial",
          "Registrar transacciones (ingresos y egresos)",
          "Ver saldo actual",
          "Ver historial de movimientos",
        ],
      },
      {
        title: "Registrar Ingresos",
        content:
          "Los ingresos de ventas se registran automáticamente al recibir pagos. También puedes registrar otros ingresos manualmente (servicios, intereses, etc.).",
      },
      {
        title: "Registrar Gastos",
        content: "Para registrar un gasto:",
        steps: [
          "Haz clic en 'Nuevo Gasto'",
          "Selecciona la categoría (arriendo, servicios, nómina, etc.)",
          "Ingresa el monto y descripción",
          "Selecciona la cuenta bancaria de donde se paga",
          "Indica la fecha del gasto",
          "Guarda el gasto",
        ],
      },
      {
        title: "Resumen Financiero",
        content:
          "El dashboard de finanzas muestra el resumen del mes: total de ingresos, gastos, utilidad y saldo en cuentas.",
      },
    ],
    tips: [
      "Categoriza correctamente cada gasto para tener reportes precisos",
      "Reconcilia tus cuentas bancarias del sistema con extractos reales mensualmente",
      "Los pagos a proveedores se pueden registrar automáticamente como gastos",
      "Exporta reportes financieros para tu contador",
    ],
  },

  hr: {
    title: "Recursos Humanos y Nómina",
    description:
      "Sistema completo de gestión de personal, nómina colombiana, préstamos, novedades y reportes laborales.",
    sections: [
      {
        title: "Gestión de Empleados",
        content: "Registra todos los datos de tus empleados:",
        steps: [
          "Información personal: nombre, documento, contacto",
          "Información laboral: cargo, área, salario, tipo de contrato",
          "Seguridad social: EPS, AFP, ARL, caja de compensación",
          "Nivel de riesgo ARL (del I al V)",
          "Fechas de ingreso y retiro (si aplica)",
        ],
      },
      {
        title: "Novedades de Nómina",
        content: "Registra las novedades que afectan el pago:",
        steps: [
          "Horas extras: diurnas (25%), nocturnas (75%), dominicales (100%)",
          "Recargos: nocturnos, dominicales, festivos",
          "Incapacidades: por enfermedad o accidente",
          "Licencias: maternidad, paternidad, no remuneradas",
          "Comisiones y bonificaciones",
          "Descuentos y deducciones",
        ],
      },
      {
        title: "Cálculo de Nómina",
        content: "El sistema calcula automáticamente:",
        steps: [
          "Devengados: salario, auxilio transporte, horas extras, comisiones",
          "Deducciones: salud (4%), pensión (4%), retención, préstamos",
          "Aportes patronales: salud (8.5%), pensión (12%), ARL, caja (4%), ICBF (3%), SENA (2%)",
          "Provisiones: cesantías, intereses, prima, vacaciones",
        ],
      },
      {
        title: "Períodos de Nómina",
        content:
          "Crea períodos quincenales o mensuales. El sistema procesa todas las novedades del período y genera la nómina completa.",
      },
      {
        title: "Préstamos y Libranzas",
        content: "Gestiona préstamos a empleados con:",
        steps: [
          "Cálculo automático de cuotas",
          "Intereses configurables",
          "Descuento automático en nómina",
          "Control de saldo pendiente",
        ],
      },
      {
        title: "Liquidaciones Finales",
        content:
          "Cuando un empleado se retira, el sistema calcula automáticamente cesantías, vacaciones, prima e indemnización según el motivo de retiro.",
      },
      {
        title: "Reportes de Nómina",
        content: "Genera reportes detallados de costos laborales, provisiones, ausentismo, costos de ARL y novedades.",
      },
    ],
    tips: [
      "Actualiza los parámetros legales (salario mínimo, UVT, auxilio transporte) cada año",
      "Registra las novedades a medida que ocurren, no al final del período",
      "Verifica que cada empleado tenga asignado su nivel de riesgo ARL correcto",
      "Aprueba las novedades antes de procesar la nómina",
      "Imprime los desprendibles de pago y entrégalos a cada empleado",
      "Revisa las provisiones acumuladas para planificar pagos de cesantías y prima",
    ],
  },

  reports: {
    title: "Reportes y Análisis",
    description:
      "Genera reportes detallados de ventas, inventario, compras y gastos con gráficas interactivas y exportación a Excel.",
    sections: [
      {
        title: "Reporte de Ventas",
        content: "Analiza tus ventas con métricas clave:",
        steps: [
          "Ventas totales acumuladas",
          "Total de facturas emitidas",
          "Número de clientes activos",
          "Ticket promedio por factura",
          "Productos más vendidos con cantidades",
        ],
      },
      {
        title: "Reporte de Gastos",
        content: "Controla tus gastos organizados por categoría:",
        steps: [
          "Gastos totales acumulados",
          "Gastos del mes actual",
          "Top 5 categorías con mayor gasto",
          "Distribución de gastos por tipo",
        ],
      },
      {
        title: "Reporte de Inventario",
        content: "Monitorea el estado de tu inventario:",
        steps: [
          "Total de productos en catálogo",
          "Productos con stock bajo (alertas en naranja)",
          "Productos sin stock (alertas en rojo)",
          "Tabla completa con estado de cada producto",
        ],
      },
      {
        title: "Reporte de Rentabilidad",
        content: "Analiza la rentabilidad de tu negocio con indicadores clave:",
        steps: [
          "Ingresos totales del período",
          "Costos totales (gastos + costo de productos vendidos)",
          "Utilidad bruta (ingresos - costo productos)",
          "Utilidad neta (ingresos - costos totales)",
          "Margen de utilidad en porcentaje",
          "Gráfica de tendencia de ingresos vs costos (últimos 6 meses)",
          "Gráfica de utilidad mensual",
        ],
      },
      {
        title: "Reporte de Clientes",
        content: "Analiza el comportamiento de tus clientes:",
        steps: [
          "Total de clientes registrados",
          "Clientes activos (con compras)",
          "Nuevos clientes del mes",
          "Valor promedio de pedido",
          "Top 10 clientes por monto gastado",
          "Clasificación por tipo (empresa o individual)",
        ],
      },
      {
        title: "Reporte de Proveedores",
        content: "Evalúa tus relaciones con proveedores:",
        steps: [
          "Total de proveedores registrados",
          "Total de compras realizadas",
          "Pagos pendientes a proveedores",
          "Valor promedio de compra",
          "Top 10 proveedores por monto comprado",
          "Información de contacto de cada proveedor",
        ],
      },
      {
        title: "Filtros y Períodos",
        content:
          "Personaliza los reportes según tus necesidades. El reporte de rentabilidad permite seleccionar entre mes actual, trimestre o año completo.",
      },
      {
        title: "Exportar a Excel",
        content:
          "Todos los reportes incluyen un botón 'Exportar' que genera archivos CSV compatibles con Excel para análisis más profundos o presentaciones.",
      },
      {
        title: "Soporte Multi-Moneda",
        content:
          "Todos los reportes respetan la configuración de moneda global del sistema, mostrando montos en COP con equivalentes en la moneda seleccionada.",
      },
    ],
    tips: [
      "Usa el reporte de rentabilidad para tomar decisiones estratégicas sobre precios y costos",
      "Genera reportes mensuales para identificar tendencias de crecimiento",
      "El reporte de clientes te ayuda a identificar tu segmento más valioso",
      "Compara períodos diferentes para medir el crecimiento del negocio",
      "Usa los reportes de inventario para planificar compras y evitar quiebres de stock",
      "Analiza los gastos por categoría en el reporte de gastos para optimizar costos",
      "El reporte de proveedores te ayuda a negociar mejores condiciones con tus principales aliados",
      "Exporta los datos a Excel para crear presentaciones ejecutivas",
      "Revisa el margen de utilidad regularmente para asegurar la rentabilidad del negocio",
    ],
  },

  settings: {
    title: "Configuración del Sistema",
    description: "Personaliza tu perfil, apariencia y preferencias generales del ERP.",
    sections: [
      {
        title: "Perfil de Usuario",
        content: "En esta sección puedes actualizar:",
        steps: [
          "Nombre y datos personales",
          "Foto de perfil",
          "Cambio de contraseña",
          "Preferencias de notificaciones",
        ],
      },
      {
        title: "Apariencia",
        content: "Personaliza cómo se ve el sistema:",
        steps: ["Modo claro, oscuro o automático", "Colores de acento", "Tamaño de fuente"],
      },
      {
        title: "Plantillas de Impresión",
        content:
          "Configura el diseño de facturas, cotizaciones y otros documentos. Agrega tu logo, colores corporativos y términos y condiciones.",
      },
      {
        title: "Integraciones",
        content: "Conecta el sistema con servicios externos como WhatsApp Business, email SMTP, y más.",
      },
    ],
    tips: [
      "Mantén tu contraseña segura y cámbiala periódicamente",
      "El modo oscuro reduce la fatiga visual en ambientes con poca luz",
      "Personaliza las plantillas de impresión con tu branding corporativo",
    ],
  },

  returns: {
    title: "Devoluciones y Notas de Crédito",
    description:
      "Gestiona devoluciones de productos y genera notas de crédito automáticamente. Control completo del proceso de devolución desde la recepción hasta el ajuste de inventario.",
    sections: [
      {
        title: "Crear una Devolución",
        content: "Para procesar la devolución de productos vendidos:",
        steps: [
          "Haz clic en 'Nueva Devolución'",
          "Busca y selecciona la factura original",
          "Selecciona los productos que el cliente devuelve",
          "Indica las cantidades devueltas (puede ser parcial)",
          "Selecciona el motivo de devolución (defectuoso, dañado, incorrecto, etc.)",
          "Marca si los productos se devuelven al inventario",
          "Agrega notas adicionales si es necesario",
          "Guarda la devolución",
        ],
      },
      {
        title: "Nota de Crédito Automática",
        content:
          "Al crear una devolución, el sistema genera automáticamente una nota de crédito por el valor de los productos devueltos. Esta nota de crédito se vincula a la factura original y ajusta el estado de pago.",
      },
      {
        title: "Devolución al Inventario",
        content:
          "Si marcas la opción 'Devolver al stock', el sistema incrementará automáticamente el inventario de los productos devueltos. Usa esta opción solo si los productos están en buen estado para reventa.",
      },
      {
        title: "Estados de Devolución",
        content: "Las devoluciones pueden estar en diferentes estados:",
        steps: [
          "Pendiente: Devolución registrada, esperando aprobación",
          "Aprobada: Devolución aceptada, nota de crédito generada",
          "Rechazada: Devolución no aceptada",
          "Procesada: Productos devueltos al inventario y cuenta ajustada",
        ],
      },
      {
        title: "Reportes de Devoluciones",
        content:
          "Accede a reportes detallados que muestran análisis por motivo de devolución, tendencias mensuales y clientes con más devoluciones para identificar patrones y mejorar la calidad.",
      },
    ],
    tips: [
      "Revisa la condición de los productos antes de devolverlos al inventario",
      "Analiza los motivos de devolución para detectar problemas de calidad o servicio",
      "Las notas de crédito pueden aplicarse a futuras compras del cliente",
      "Exporta reportes de devoluciones para análisis de calidad y mejora continua",
    ],
  },

  crm: {
    title: "CRM - Gestión de Relaciones con Clientes",
    description:
      "Sistema completo de CRM con pipeline de ventas, gestión de oportunidades, seguimiento de interacciones y scoring de leads para maximizar conversiones.",
    sections: [
      {
        title: "Pipeline de Ventas",
        content: "Visualiza y gestiona tus oportunidades de venta en un tablero Kanban con 7 etapas:",
        steps: [
          "Prospecto: Leads nuevos sin contactar",
          "Contactado: Primer contacto realizado",
          "Calificado: Lead calificado como oportunidad real",
          "Propuesta: Cotización o propuesta enviada",
          "Negociación: En proceso de cierre",
          "Ganado: Venta cerrada exitosamente",
          "Perdido: Oportunidad perdida",
        ],
      },
      {
        title: "Crear Oportunidades",
        content: "Para agregar una nueva oportunidad:",
        steps: [
          "Haz clic en 'Nueva Oportunidad' en el pipeline",
          "Selecciona el cliente asociado",
          "Ingresa el título de la oportunidad",
          "Define el valor estimado",
          "Establece la fecha estimada de cierre",
          "Selecciona la etapa inicial",
          "Asigna un responsable",
          "Guarda la oportunidad",
        ],
      },
      {
        title: "Drag and Drop",
        content:
          "Mueve las oportunidades entre etapas arrastrándolas en el tablero. El sistema actualiza automáticamente el estado y la probabilidad de cierre según la etapa.",
      },
      {
        title: "Scoring de Leads",
        content:
          "El sistema asigna automáticamente un puntaje a cada lead basado en criterios configurables como valor de la oportunidad, actividad reciente e historial de compras.",
      },
      {
        title: "Registro de Interacciones",
        content:
          "Registra todas las interacciones con clientes: llamadas, emails, reuniones, visitas y mensajes de WhatsApp. Mantén un historial completo de comunicaciones.",
      },
      {
        title: "Gestión de Tareas",
        content:
          "Crea tareas de seguimiento asociadas a oportunidades con fechas de vencimiento, prioridades y asignación a miembros del equipo.",
      },
      {
        title: "Estadísticas del Pipeline",
        content:
          "El dashboard del CRM muestra métricas clave: valor total del pipeline, número de oportunidades, tiempo promedio de cierre y tasa de conversión por etapa.",
      },
    ],
    tips: [
      "Actualiza las oportunidades regularmente para mantener el pipeline preciso",
      "Registra todas las interacciones para tener contexto completo del cliente",
      "Usa las tareas para no olvidar seguimientos importantes",
      "Analiza las oportunidades perdidas para mejorar tu proceso de ventas",
      "Establece fechas de cierre realistas para proyecciones precisas",
    ],
  },

  chatbot: {
    title: "Asistente IA - Chatbot",
    description:
      "Asistente inteligente con IA que te ayuda a gestionar tu negocio mediante comandos naturales. Crea productos, clientes, facturas y más usando conversación.",
    sections: [
      {
        title: "¿Qué puede hacer el Chatbot?",
        content: "El asistente IA puede ayudarte con:",
        steps: [
          "Crear productos con todos sus detalles",
          "Registrar nuevos clientes y proveedores",
          "Generar cotizaciones y facturas",
          "Consultar inventario y stock de productos",
          "Ver estadísticas de ventas por período",
          "Listar clientes, productos y transacciones con filtros",
          "Responder preguntas sobre el sistema",
        ],
      },
      {
        title: "Cómo Usar el Chatbot",
        content: "Simplemente escribe tu solicitud en lenguaje natural:",
        steps: [
          "'Crea un producto llamado Laptop HP con precio $2,500,000'",
          "'Muéstrame las ventas del mes actual'",
          "'Genera una factura para el cliente Juan Pérez'",
          "'¿Cuántos productos tengo con stock bajo?'",
          "'Lista los clientes registrados este mes'",
        ],
      },
      {
        title: "Modo Compacto",
        content:
          "Activa el modo compacto para reducir el espacio que ocupan los mensajes y ver más conversación en pantalla sin desplazamiento.",
      },
      {
        title: "Herramientas Disponibles",
        content:
          "El chatbot ejecuta acciones reales en tu sistema usando herramientas especializadas que validan datos y garantizan la integridad de la información.",
      },
    ],
    tips: [
      "Sé específico en tus solicitudes para obtener mejores resultados",
      "Puedes hacer múltiples preguntas de seguimiento en la misma conversación",
      "El chatbot recuerda el contexto de la conversación",
      "Verifica siempre los datos importantes que el chatbot crea o modifica",
    ],
  },

  attendance: {
    title: "Sistema de Asistencia",
    description:
      "Control de asistencia de empleados con registro de entrada/salida, detección de ubicación GPS, justificación de ausencias y reportes de puntualidad.",
    sections: [
      {
        title: "Marcar Asistencia",
        content: "Los empleados pueden registrar su entrada y salida de dos formas:",
        steps: [
          "Botón manual: Simplemente presionar el botón de entrada/salida",
          "Escaneo QR: Cada empleado tiene un código QR único para escanear",
        ],
      },
      {
        title: "Detección Automática",
        content: "El sistema detecta automáticamente:",
        steps: [
          "Ubicación GPS al marcar la asistencia",
          "Hora exacta de entrada y salida",
          "Retrasos comparando con el horario estándar (8:30 AM)",
          "Horas trabajadas calculadas automáticamente",
        ],
      },
      {
        title: "Justificar Ausencias",
        content:
          "Si un empleado no puede asistir, puede justificar su ausencia desde el portal de empleados indicando el motivo y adjuntando documentos si es necesario.",
      },
      {
        title: "Historial y Estadísticas",
        content:
          "Los empleados pueden ver su historial completo de asistencia con estadísticas del mes: días trabajados, retrasos, ausencias y porcentaje de puntualidad.",
      },
      {
        title: "Reportes de Asistencia",
        content:
          "Los administradores pueden generar reportes de asistencia por empleado, departamento o período para análisis de ausentismo y puntualidad.",
      },
    ],
    tips: [
      "Marca tu entrada al llegar y la salida al terminar tu jornada",
      "Asegúrate de tener permisos de ubicación habilitados",
      "Justifica las ausencias el mismo día cuando sea posible",
      "Revisa tu historial regularmente para verificar que todo esté correcto",
      "Contacta a RR.HH. si detectas algún error en tus registros",
    ],
  },

  campaigns: {
    title: "Campañas de Email",
    description: "Crea y gestiona campañas de email marketing para comunicarte con tus clientes de forma masiva.",
    sections: [
      {
        title: "Crear una Campaña",
        content: "Para crear una nueva campaña de email:",
        steps: [
          "Haz clic en 'Nueva Campaña'",
          "Ingresa el nombre y asunto del email",
          "Selecciona los destinatarios (todos los clientes o segmento específico)",
          "Elige una plantilla o escribe el contenido desde cero",
          "Vista previa del email",
          "Envía inmediatamente o programa para después",
        ],
      },
      {
        title: "Plantillas de Email",
        content:
          "Usa plantillas prediseñadas para crear emails profesionales rápidamente. Puedes personalizar colores, logos y contenido.",
      },
      {
        title: "Estadísticas",
        content: "Después de enviar una campaña, podrás ver estadísticas de apertura, clics y entregas exitosas.",
      },
    ],
    tips: [
      "Usa asuntos cortos y atractivos para mejorar la tasa de apertura",
      "Personaliza los emails con el nombre del cliente usando variables",
      "Envía campañas en horarios donde tus clientes estén más activos",
      "Prueba diferentes diseños y analiza cuál funciona mejor",
    ],
  },

  audit: {
    title: "Registro de Auditoría",
    description:
      "Consulta el historial completo de todas las acciones realizadas en el sistema para seguridad y trazabilidad.",
    sections: [
      {
        title: "¿Qué se registra?",
        content: "El sistema registra automáticamente:",
        steps: [
          "Creación de registros (clientes, facturas, productos, etc.)",
          "Actualizaciones y modificaciones",
          "Eliminaciones de registros",
          "Inicios y cierres de sesión",
          "Cambios de configuración",
        ],
      },
      {
        title: "Información Capturada",
        content:
          "Cada registro incluye: usuario que realizó la acción, fecha y hora, tipo de entidad afectada, valores anteriores y nuevos, dirección IP.",
      },
      {
        title: "Filtros y Búsqueda",
        content: "Usa los filtros para encontrar registros específicos por tipo de acción, usuario, fecha o entidad.",
      },
    ],
    tips: [
      "Revisa periódicamente los registros de auditoría para detectar actividad sospechosa",
      "Los registros de auditoría no pueden ser modificados ni eliminados",
      "Exporta registros para cumplimiento normativo y auditorías externas",
    ],
  },
}
