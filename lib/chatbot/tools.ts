import { tool } from "ai"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"

export const listEmployeesTool = tool({
  description: "Listar empleados con filtros opcionales",
  inputSchema: z.object({
    search: z.string().optional().describe("Buscar por nombre o código"),
    status: z.enum(["active", "inactive"]).optional().describe("Filtrar por estado"),
    department: z.string().optional().describe("Filtrar por departamento"),
    limit: z.number().int().positive().default(10).describe("Cantidad máxima de resultados"),
  }),
  execute: async ({ search, status, department, limit }) => {
    const supabase = await createClient()

    let query = supabase.from("employees").select("*").limit(limit).order("created_at", { ascending: false })

    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,employee_code.ilike.%${search}%`)
    }
    if (status) {
      query = query.eq("status", status)
    }
    if (department) {
      query = query.eq("department", department)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar empleados: ${error.message}`)
    return { success: true, employees: data, count: data?.length || 0 }
  },
})

export const getAttendanceStatsTool = tool({
  description: "Obtener estadísticas de asistencia de empleados",
  inputSchema: z.object({
    employee_id: z.string().uuid().optional().describe("ID del empleado (opcional para ver todos)"),
    start_date: z.string().describe("Fecha inicial (YYYY-MM-DD)"),
    end_date: z.string().describe("Fecha final (YYYY-MM-DD)"),
  }),
  execute: async ({ employee_id, start_date, end_date }) => {
    const supabase = await createClient()

    let query = supabase
      .from("attendance")
      .select("*, employees(first_name, last_name)")
      .gte("date", start_date)
      .lte("date", end_date)

    if (employee_id) {
      query = query.eq("employee_id", employee_id)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al obtener asistencia: ${error.message}`)

    const totalDays = data?.length || 0
    const lateDays = data?.filter((a) => a.is_late).length || 0
    const absentDays = data?.filter((a) => a.status === "absent").length || 0

    return {
      success: true,
      stats: {
        total_days: totalDays,
        late_days: lateDays,
        absent_days: absentDays,
        on_time_days: totalDays - lateDays - absentDays,
        attendance_rate: totalDays > 0 ? (((totalDays - absentDays) / totalDays) * 100).toFixed(2) : 0,
      },
      records: data,
    }
  },
})

export const getFinancialSummaryTool = tool({
  description: "Obtener resumen financiero del período",
  inputSchema: z.object({
    start_date: z.string().describe("Fecha inicial (YYYY-MM-DD)"),
    end_date: z.string().describe("Fecha final (YYYY-MM-DD)"),
  }),
  execute: async ({ start_date, end_date }) => {
    const supabase = await createClient()

    // Ingresos de ventas
    const { data: sales } = await supabase
      .from("sales_invoices")
      .select("total_amount, payment_status")
      .gte("invoice_date", start_date)
      .lte("invoice_date", end_date)

    // Gastos
    const { data: expenses } = await supabase
      .from("expenses")
      .select("amount")
      .gte("payment_date", start_date)
      .lte("payment_date", end_date)

    const totalIncome = sales?.reduce((acc, s) => acc + (s.total_amount || 0), 0) || 0
    const totalExpenses = expenses?.reduce((acc, e) => acc + (e.amount || 0), 0) || 0
    const netProfit = totalIncome - totalExpenses

    return {
      success: true,
      summary: {
        total_income: totalIncome,
        total_expenses: totalExpenses,
        net_profit: netProfit,
        profit_margin: totalIncome > 0 ? ((netProfit / totalIncome) * 100).toFixed(2) : 0,
        period: { start_date, end_date },
      },
    }
  },
})

export const listOpportunitiesTool = tool({
  description: "Listar oportunidades de venta del CRM",
  inputSchema: z.object({
    status: z.enum(["open", "won", "lost"]).optional().describe("Filtrar por estado"),
    stage_id: z.string().uuid().optional().describe("Filtrar por etapa del pipeline"),
    limit: z.number().int().positive().default(10).describe("Cantidad máxima de resultados"),
  }),
  execute: async ({ status, stage_id, limit }) => {
    const supabase = await createClient()

    let query = supabase
      .from("crm_opportunities")
      .select(
        "*, customers(company_name), crm_pipeline_stages(name), profiles!crm_opportunities_assigned_to_fkey(full_name)",
      )
      .limit(limit)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }
    if (stage_id) {
      query = query.eq("stage_id", stage_id)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar oportunidades: ${error.message}`)

    return { success: true, opportunities: data, count: data?.length || 0 }
  },
})

export const createTaskTool = tool({
  description: "Crear una tarea en el CRM",
  inputSchema: z.object({
    title: z.string().describe("Título de la tarea"),
    description: z.string().optional().describe("Descripción de la tarea"),
    due_date: z.string().describe("Fecha de vencimiento (YYYY-MM-DD HH:mm)"),
    priority: z.enum(["low", "medium", "high", "urgent"]).describe("Prioridad"),
    assigned_to: z.string().uuid().describe("ID del usuario asignado"),
    customer_id: z.string().uuid().optional().describe("ID del cliente relacionado"),
    opportunity_id: z.string().uuid().optional().describe("ID de la oportunidad relacionada"),
  }),
  execute: async ({ title, description, due_date, priority, assigned_to, customer_id, opportunity_id }) => {
    const supabase = await createClient()

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error("Usuario no autenticado")

    const { data, error } = await supabase
      .from("crm_tasks")
      .insert({
        title,
        description,
        due_date,
        priority,
        assigned_to,
        customer_id,
        opportunity_id,
        status: "pending",
        created_by: user.user.id,
      })
      .select()
      .single()

    if (error) throw new Error(`Error al crear tarea: ${error.message}`)
    return { success: true, task: data }
  },
})

export const listReturnsTool = tool({
  description: "Listar devoluciones de productos",
  inputSchema: z.object({
    status: z.enum(["pending", "approved", "rejected"]).optional().describe("Filtrar por estado"),
    customer_id: z.string().uuid().optional().describe("Filtrar por cliente"),
    limit: z.number().int().positive().default(10).describe("Cantidad máxima de resultados"),
  }),
  execute: async ({ status, customer_id, limit }) => {
    const supabase = await createClient()

    let query = supabase
      .from("credit_notes")
      .select("*, customers(company_name), sales_invoices(invoice_number)")
      .limit(limit)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }
    if (customer_id) {
      query = query.eq("customer_id", customer_id)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar devoluciones: ${error.message}`)

    return { success: true, returns: data, count: data?.length || 0 }
  },
})

export const listPurchaseOrdersTool = tool({
  description: "Listar órdenes de compra",
  inputSchema: z.object({
    status: z.enum(["draft", "sent", "confirmed", "received", "cancelled"]).optional(),
    supplier_id: z.string().uuid().optional().describe("Filtrar por proveedor"),
    limit: z.number().int().positive().default(10),
  }),
  execute: async ({ status, supplier_id, limit }) => {
    const supabase = await createClient()

    let query = supabase
      .from("purchase_orders")
      .select("*, suppliers(company_name)")
      .limit(limit)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }
    if (supplier_id) {
      query = query.eq("supplier_id", supplier_id)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar órdenes de compra: ${error.message}`)

    return { success: true, purchase_orders: data, count: data?.length || 0 }
  },
})

export const listCreditAgreementsTool = tool({
  description: "Listar acuerdos de crédito con clientes",
  inputSchema: z.object({
    status: z.enum(["active", "completed", "defaulted"]).optional(),
    customer_id: z.string().uuid().optional(),
    limit: z.number().int().positive().default(10),
  }),
  execute: async ({ status, customer_id, limit }) => {
    const supabase = await createClient()

    let query = supabase
      .from("credit_agreements")
      .select("*, customers(company_name)")
      .limit(limit)
      .order("created_at", { ascending: false })

    if (status) {
      query = query.eq("status", status)
    }
    if (customer_id) {
      query = query.eq("customer_id", customer_id)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar acuerdos de crédito: ${error.message}`)

    return { success: true, credit_agreements: data, count: data?.length || 0 }
  },
})

export const createProductTool = tool({
  description: "Crear un nuevo producto en el inventario",
  inputSchema: z.object({
    name: z.string().describe("Nombre del producto"),
    description: z.string().optional().describe("Descripción del producto"),
    product_code: z.string().describe("Código único del producto"),
    category_id: z.string().uuid().optional().describe("ID de la categoría"),
    purchase_price: z.number().positive().describe("Precio de compra"),
    sale_price: z.number().positive().describe("Precio de venta"),
    stock_quantity: z.number().int().nonnegative().describe("Cantidad en stock"),
    min_stock_level: z.number().int().nonnegative().optional().describe("Stock mínimo"),
    unit: z.string().describe("Unidad de medida (ej: unidad, kg, litro)"),
  }),
  execute: async ({
    name,
    description,
    product_code,
    category_id,
    purchase_price,
    sale_price,
    stock_quantity,
    min_stock_level,
    unit,
  }) => {
    const supabase = await createClient()

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error("Usuario no autenticado")

    const { data, error } = await supabase
      .from("products")
      .insert({
        name,
        description,
        product_code,
        category_id,
        purchase_price,
        sale_price,
        stock_quantity,
        min_stock_level,
        unit,
        status: "active",
        created_by: user.user.id,
      })
      .select()
      .single()

    if (error) throw new Error(`Error al crear producto: ${error.message}`)
    return { success: true, product: data }
  },
})

export const listProductsTool = tool({
  description: "Listar productos del inventario con filtros opcionales",
  inputSchema: z.object({
    search: z.string().optional().describe("Buscar por nombre o código"),
    category_id: z.string().uuid().optional().describe("Filtrar por categoría"),
    status: z.enum(["active", "inactive"]).optional().describe("Filtrar por estado"),
    limit: z.number().int().positive().default(10).describe("Cantidad máxima de resultados"),
  }),
  execute: async ({ search, category_id, status, limit }) => {
    const supabase = await createClient()

    let query = supabase.from("products").select("*, product_categories(name)").limit(limit)

    if (search) {
      query = query.or(`name.ilike.%${search}%,product_code.ilike.%${search}%`)
    }
    if (category_id) {
      query = query.eq("category_id", category_id)
    }
    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar productos: ${error.message}`)
    return { success: true, products: data, count: data?.length || 0 }
  },
})

export const createCustomerTool = tool({
  description: "Crear un nuevo cliente",
  inputSchema: z.object({
    company_name: z.string().describe("Nombre de la empresa o persona"),
    contact_name: z.string().describe("Nombre del contacto"),
    email: z.string().email().describe("Email del cliente"),
    phone: z.string().describe("Teléfono del cliente"),
    customer_type: z.enum(["individual", "company"]).describe("Tipo de cliente"),
    tax_id: z.string().optional().describe("NIT o cédula"),
    address: z.string().optional().describe("Dirección"),
    city: z.string().optional().describe("Ciudad"),
    credit_limit: z.number().nonnegative().optional().describe("Límite de crédito"),
  }),
  execute: async ({ company_name, contact_name, email, phone, customer_type, tax_id, address, city, credit_limit }) => {
    const supabase = await createClient()

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error("Usuario no autenticado")

    // Generar código de cliente único
    const { count } = await supabase.from("customers").select("*", { count: "exact", head: true })

    const customer_code = `CUST-${String((count || 0) + 1).padStart(6, "0")}`

    const { data, error } = await supabase
      .from("customers")
      .insert({
        company_name,
        contact_name,
        email,
        phone,
        customer_type,
        tax_id,
        address,
        city,
        credit_limit: credit_limit || 0,
        customer_code,
        status: "active",
        created_by: user.user.id,
      })
      .select()
      .single()

    if (error) throw new Error(`Error al crear cliente: ${error.message}`)
    return { success: true, customer: data }
  },
})

export const listCustomersTool = tool({
  description: "Listar clientes con filtros opcionales",
  inputSchema: z.object({
    search: z.string().optional().describe("Buscar por nombre, email o código"),
    customer_type: z.enum(["individual", "company"]).optional().describe("Filtrar por tipo"),
    status: z.enum(["active", "inactive"]).optional().describe("Filtrar por estado"),
    limit: z.number().int().positive().default(10).describe("Cantidad máxima de resultados"),
  }),
  execute: async ({ search, customer_type, status, limit }) => {
    const supabase = await createClient()

    let query = supabase.from("customers").select("*").limit(limit).order("created_at", { ascending: false })

    if (search) {
      query = query.or(`company_name.ilike.%${search}%,email.ilike.%${search}%,customer_code.ilike.%${search}%`)
    }
    if (customer_type) {
      query = query.eq("customer_type", customer_type)
    }
    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al listar clientes: ${error.message}`)
    return { success: true, customers: data, count: data?.length || 0 }
  },
})

export const createQuoteTool = tool({
  description: "Crear una nueva cotización para un cliente",
  inputSchema: z.object({
    customer_id: z.string().uuid().describe("ID del cliente"),
    items: z
      .array(
        z.object({
          product_id: z.string().uuid().describe("ID del producto"),
          quantity: z.number().int().positive().describe("Cantidad"),
          unit_price: z.number().positive().describe("Precio unitario"),
          discount_percent: z.number().nonnegative().optional().default(0).describe("Descuento en porcentaje"),
        }),
      )
      .min(1)
      .describe("Lista de productos a cotizar"),
    valid_days: z.number().int().positive().default(30).describe("Días de validez de la cotización"),
    notes: z.string().optional().describe("Notas adicionales"),
  }),
  execute: async ({ customer_id, items, valid_days, notes }) => {
    const supabase = await createClient()

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error("Usuario no autenticado")

    // Generar número de cotización
    const { count } = await supabase.from("quotes").select("*", { count: "exact", head: true })

    const quote_number = `QUOTE-${String((count || 0) + 1).padStart(6, "0")}`

    // Calcular totales
    let subtotal = 0
    let tax_amount = 0

    const quoteItems = items.map((item) => {
      const itemSubtotal = item.quantity * item.unit_price
      const discount = itemSubtotal * ((item.discount_percent || 0) / 100)
      const itemTotal = itemSubtotal - discount
      const itemTax = itemTotal * 0.19 // IVA 19%

      subtotal += itemSubtotal
      tax_amount += itemTax

      return {
        ...item,
        subtotal: itemSubtotal,
        tax_rate: 19,
        tax_amount: itemTax,
        total: itemTotal + itemTax,
      }
    })

    const total_amount = subtotal + tax_amount
    const quote_date = new Date().toISOString().split("T")[0]
    const valid_until = new Date(Date.now() + valid_days * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    // Crear cotización
    const { data: quote, error: quoteError } = await supabase
      .from("quotes")
      .insert({
        quote_number,
        customer_id,
        quote_date,
        valid_until,
        subtotal,
        tax_amount,
        total_amount,
        status: "pending",
        notes,
        created_by: user.user.id,
      })
      .select()
      .single()

    if (quoteError) throw new Error(`Error al crear cotización: ${quoteError.message}`)

    // Crear items de la cotización
    const quoteItemsData = quoteItems.map((item) => ({
      quote_id: quote.id,
      ...item,
    }))

    const { error: itemsError } = await supabase.from("quote_items").insert(quoteItemsData)

    if (itemsError) throw new Error(`Error al crear items de cotización: ${itemsError.message}`)

    return { success: true, quote }
  },
})

export const createInvoiceTool = tool({
  description: "Crear una nueva factura de venta",
  inputSchema: z.object({
    customer_id: z.string().uuid().describe("ID del cliente"),
    items: z
      .array(
        z.object({
          product_id: z.string().uuid().describe("ID del producto"),
          quantity: z.number().int().positive().describe("Cantidad"),
          unit_price: z.number().positive().describe("Precio unitario"),
          discount_percent: z.number().nonnegative().optional().default(0).describe("Descuento en porcentaje"),
        }),
      )
      .min(1)
      .describe("Lista de productos a facturar"),
    payment_method: z.enum(["cash", "card", "transfer", "credit"]).describe("Método de pago"),
    notes: z.string().optional().describe("Notas adicionales"),
  }),
  execute: async ({ customer_id, items, payment_method, notes }) => {
    const supabase = await createClient()

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error("Usuario no autenticado")

    // Generar número de factura
    const { count } = await supabase.from("sales_invoices").select("*", { count: "exact", head: true })

    const invoice_number = `INV-${String((count || 0) + 1).padStart(6, "0")}`

    // Calcular totales
    let subtotal = 0
    let tax_amount = 0

    const invoiceItems = items.map((item) => {
      const itemSubtotal = item.quantity * item.unit_price
      const discount = itemSubtotal * ((item.discount_percent || 0) / 100)
      const itemTotal = itemSubtotal - discount
      const itemTax = itemTotal * 0.19 // IVA 19%

      subtotal += itemSubtotal
      tax_amount += itemTax

      return {
        ...item,
        subtotal: itemSubtotal,
        tax_rate: 19,
        tax_amount: itemTax,
        total: itemTotal + itemTax,
      }
    })

    const total_amount = subtotal + tax_amount
    const invoice_date = new Date().toISOString().split("T")[0]
    const due_date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

    // Crear factura
    const { data: invoice, error: invoiceError } = await supabase
      .from("sales_invoices")
      .insert({
        invoice_number,
        customer_id,
        invoice_date,
        due_date,
        subtotal,
        tax_amount,
        total_amount,
        paid_amount: payment_method !== "credit" ? total_amount : 0,
        payment_status: payment_method !== "credit" ? "paid" : "pending",
        payment_method,
        status: "pending",
        notes,
        created_by: user.user.id,
      })
      .select()
      .single()

    if (invoiceError) throw new Error(`Error al crear factura: ${invoiceError.message}`)

    // Crear items de la factura
    const invoiceItemsData = invoiceItems.map((item) => ({
      invoice_id: invoice.id,
      ...item,
    }))

    const { error: itemsError } = await supabase.from("sales_invoice_items").insert(invoiceItemsData)

    if (itemsError) throw new Error(`Error al crear items de factura: ${itemsError.message}`)

    // Actualizar inventario
    for (const item of items) {
      const { data: product } = await supabase
        .from("products")
        .select("stock_quantity")
        .eq("id", item.product_id)
        .single()

      if (product) {
        await supabase
          .from("products")
          .update({ stock_quantity: product.stock_quantity - item.quantity })
          .eq("id", item.product_id)
      }
    }

    return { success: true, invoice }
  },
})

export const createSupplierTool = tool({
  description: "Crear un nuevo proveedor",
  inputSchema: z.object({
    company_name: z.string().describe("Nombre de la empresa"),
    contact_name: z.string().describe("Nombre del contacto"),
    email: z.string().email().describe("Email del proveedor"),
    phone: z.string().describe("Teléfono del proveedor"),
    tax_id: z.string().optional().describe("NIT"),
    address: z.string().optional().describe("Dirección"),
    payment_terms: z.number().int().positive().default(30).describe("Días de plazo de pago"),
  }),
  execute: async ({ company_name, contact_name, email, phone, tax_id, address, payment_terms }) => {
    const supabase = await createClient()

    const { data: user } = await supabase.auth.getUser()
    if (!user.user) throw new Error("Usuario no autenticado")

    const { count } = await supabase.from("suppliers").select("*", { count: "exact", head: true })

    const supplier_code = `SUPP-${String((count || 0) + 1).padStart(6, "0")}`

    const { data, error } = await supabase
      .from("suppliers")
      .insert({
        company_name,
        contact_name,
        email,
        phone,
        tax_id,
        address,
        payment_terms,
        supplier_code,
        status: "active",
        created_by: user.user.id,
      })
      .select()
      .single()

    if (error) throw new Error(`Error al crear proveedor: ${error.message}`)
    return { success: true, supplier: data }
  },
})

export const getSalesStatsTool = tool({
  description: "Obtener estadísticas de ventas",
  inputSchema: z.object({
    start_date: z.string().describe("Fecha inicial (YYYY-MM-DD)"),
    end_date: z.string().describe("Fecha final (YYYY-MM-DD)"),
  }),
  execute: async ({ start_date, end_date }) => {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("sales_invoices")
      .select("total_amount, payment_status, created_at")
      .gte("invoice_date", start_date)
      .lte("invoice_date", end_date)

    if (error) throw new Error(`Error al obtener estadísticas: ${error.message}`)

    const totalSales = data?.reduce((acc, inv) => acc + (inv.total_amount || 0), 0) || 0
    const paidInvoices = data?.filter((inv) => inv.payment_status === "paid").length || 0
    const pendingInvoices = data?.filter((inv) => inv.payment_status === "pending").length || 0

    return {
      success: true,
      stats: {
        total_sales: totalSales,
        total_invoices: data?.length || 0,
        paid_invoices: paidInvoices,
        pending_invoices: pendingInvoices,
        period: { start_date, end_date },
      },
    }
  },
})

export const getInventoryStatsTool = tool({
  description: "Obtener estadísticas del inventario",
  inputSchema: z.object({
    low_stock_only: z.boolean().optional().default(false).describe("Solo mostrar productos con stock bajo"),
  }),
  execute: async ({ low_stock_only }) => {
    const supabase = await createClient()

    let query = supabase
      .from("products")
      .select("name, stock_quantity, min_stock_level, product_code")
      .eq("status", "active")

    if (low_stock_only) {
      query = query.filter("stock_quantity", "lte", "min_stock_level")
    }

    const { data, error } = await query
    if (error) throw new Error(`Error al obtener inventario: ${error.message}`)

    const lowStockProducts = data?.filter((p) => p.stock_quantity <= (p.min_stock_level || 0)) || []

    return {
      success: true,
      stats: {
        total_products: data?.length || 0,
        low_stock_products: lowStockProducts.length,
        products: low_stock_only ? data : lowStockProducts,
      },
    }
  },
})

export const allTools = {
  // Productos e Inventario
  createProduct: createProductTool,
  listProducts: listProductsTool,
  getInventoryStats: getInventoryStatsTool,

  // Clientes
  createCustomer: createCustomerTool,
  listCustomers: listCustomersTool,

  // Proveedores
  createSupplier: createSupplierTool,

  // Ventas
  createQuote: createQuoteTool,
  createInvoice: createInvoiceTool,
  getSalesStats: getSalesStatsTool,

  // RR.HH.
  listEmployees: listEmployeesTool,
  getAttendanceStats: getAttendanceStatsTool,

  // Finanzas
  getFinancialSummary: getFinancialSummaryTool,

  // CRM
  listOpportunities: listOpportunitiesTool,
  createTask: createTaskTool,

  // Devoluciones
  listReturns: listReturnsTool,

  // Compras
  listPurchaseOrders: listPurchaseOrdersTool,

  // Créditos
  listCreditAgreements: listCreditAgreementsTool,
}
