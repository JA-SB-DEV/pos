export function generateProjectBrochurePDF() {
  const content = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px 30px;
      border-radius: 10px;
      margin-bottom: 30px;
      text-align: center;
    }
    .header h1 {
      margin: 0 0 10px 0;
      font-size: 36px;
    }
    .header p {
      margin: 0;
      font-size: 18px;
      opacity: 0.9;
    }
    .section {
      margin-bottom: 30px;
      page-break-inside: avoid;
    }
    .section h2 {
      color: #667eea;
      border-bottom: 3px solid #667eea;
      padding-bottom: 10px;
      margin-bottom: 20px;
      font-size: 24px;
    }
    .section h3 {
      color: #764ba2;
      margin: 20px 0 10px 0;
      font-size: 18px;
    }
    .feature-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin: 20px 0;
    }
    .feature-card {
      background: #f8f9fa;
      border-left: 4px solid #667eea;
      padding: 15px;
      border-radius: 5px;
    }
    .feature-card h4 {
      margin: 0 0 10px 0;
      color: #667eea;
      font-size: 16px;
    }
    .feature-card p {
      margin: 0;
      font-size: 14px;
      color: #666;
    }
    ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    li {
      margin: 8px 0;
    }
    .highlight {
      background: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 15px;
      margin: 20px 0;
      border-radius: 5px;
    }
    .tech-stack {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 20px 0;
    }
    .tech-badge {
      background: #667eea;
      color: white;
      padding: 8px 15px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
    }
    .footer {
      margin-top: 50px;
      text-align: center;
      padding: 30px;
      background: #f8f9fa;
      border-radius: 10px;
    }
    .footer h3 {
      color: #667eea;
      margin: 0 0 15px 0;
    }
    .contact {
      font-size: 14px;
      color: #666;
      margin: 5px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🚀 Kyros ERP & CRM</h1>
    <p>Sistema Integral de Gestión Empresarial</p>
  </div>

  <div class="section">
    <h2>📋 Descripción del Proyecto</h2>
    <p>
      Kyros ERP & CRM es una solución empresarial completa y moderna desarrollada específicamente 
      para empresas colombianas. Integra todos los procesos de negocio en una única plataforma: 
      desde la gestión de ventas e inventario hasta recursos humanos y finanzas, con cumplimiento 
      total de la normativa laboral colombiana.
    </p>
  </div>

  <div class="section">
    <h2>⭐ Características Principales</h2>
    
    <div class="feature-grid">
      <div class="feature-card">
        <h4>💼 Gestión Comercial</h4>
        <p>Ventas, cotizaciones, facturación electrónica, clientes y CRM completo con pipeline visual.</p>
      </div>
      
      <div class="feature-card">
        <h4>📦 Control de Inventario</h4>
        <p>Kardex detallado, alertas de stock, múltiples bodegas y trazabilidad completa.</p>
      </div>
      
      <div class="feature-card">
        <h4>🛒 Gestión de Compras</h4>
        <p>Órdenes de compra, proveedores, recepción de mercancía y control de pagos.</p>
      </div>
      
      <div class="feature-card">
        <h4>👥 Recursos Humanos</h4>
        <p>Nómina colombiana, seguridad social, préstamos, liquidaciones y control de asistencia.</p>
      </div>
      
      <div class="feature-card">
        <h4>💰 Finanzas</h4>
        <p>Cuentas bancarias, ingresos, gastos, flujo de caja, presupuestos y centros de costo.</p>
      </div>
      
      <div class="feature-card">
        <h4>🔄 Devoluciones</h4>
        <p>Gestión completa de devoluciones con notas de crédito automáticas y reportes.</p>
      </div>
      
      <div class="feature-card">
        <h4>🤖 Asistente IA</h4>
        <p>Chatbot inteligente que ejecuta tareas mediante comandos en lenguaje natural.</p>
      </div>
      
      <div class="feature-card">
        <h4>📊 Reportes y Análisis</h4>
        <p>Dashboards interactivos, reportes personalizables y análisis de rentabilidad.</p>
      </div>
    </div>
  </div>

  <div class="section">
    <h2>🎯 Módulos del Sistema</h2>
    
    <h3>1. Dashboard Ejecutivo</h3>
    <ul>
      <li>Métricas clave en tiempo real: ventas, ingresos, gastos, utilidad</li>
      <li>Gráficas de tendencias y análisis comparativos</li>
      <li>Actividad reciente y notificaciones</li>
      <li>Conversión de moneda automática (COP, USD, CNY)</li>
    </ul>

    <h3>2. Ventas y CRM</h3>
    <ul>
      <li>Pipeline de ventas visual con drag & drop</li>
      <li>Gestión de oportunidades y scoring de leads</li>
      <li>Cotizaciones y conversión a facturas</li>
      <li>Facturación multi-moneda</li>
      <li>Registro de interacciones y tareas de seguimiento</li>
      <li>Envío de facturas por email y WhatsApp</li>
    </ul>

    <h3>3. Clientes y Proveedores</h3>
    <ul>
      <li>Gestión de personas naturales y jurídicas</li>
      <li>Historial completo de transacciones</li>
      <li>Estado de cuenta por cliente</li>
      <li>Portal del cliente con autoservicio</li>
      <li>Sistema de créditos y acuerdos de pago</li>
    </ul>

    <h3>4. Productos e Inventario</h3>
    <ul>
      <li>Catálogo completo con SKU, categorías y proveedores</li>
      <li>Control de stock en tiempo real</li>
      <li>Kardex detallado con movimientos</li>
      <li>Alertas de stock mínimo</li>
      <li>Ajustes y transferencias de inventario</li>
      <li>Valorización de inventario (FIFO, promedio)</li>
    </ul>

    <h3>5. Recursos Humanos</h3>
    <ul>
      <li>Gestión completa de empleados</li>
      <li>Nómina colombiana con todos los cálculos legales</li>
      <li>Seguridad social: EPS, AFP, ARL, Caja</li>
      <li>Novedades: horas extras, incapacidades, licencias</li>
      <li>Préstamos y libranzas con descuento automático</li>
      <li>Liquidaciones finales</li>
      <li>Control de asistencia con QR y GPS</li>
      <li>Portal del empleado</li>
    </ul>

    <h3>6. Finanzas y Contabilidad</h3>
    <ul>
      <li>Cuentas bancarias múltiples</li>
      <li>Registro de ingresos y gastos por categorías</li>
      <li>Presupuestos y centros de costo</li>
      <li>Flujo de caja proyectado</li>
      <li>Conciliación bancaria</li>
      <li>Reportes financieros detallados</li>
    </ul>

    <h3>7. Devoluciones y Notas de Crédito</h3>
    <ul>
      <li>Proceso completo de devoluciones</li>
      <li>Notas de crédito automáticas</li>
      <li>Devolución selectiva al inventario</li>
      <li>Análisis de motivos de devolución</li>
      <li>Reportes de tendencias</li>
    </ul>

    <h3>8. Reportes y Análisis</h3>
    <ul>
      <li>Reportes de ventas, compras e inventario</li>
      <li>Análisis de rentabilidad por producto</li>
      <li>Reportes de clientes y proveedores</li>
      <li>Reportes laborales y de nómina</li>
      <li>Análisis de flujo de caja</li>
      <li>Exportación a Excel y PDF</li>
    </ul>
  </div>

  <div class="section">
    <h2>🛠️ Stack Tecnológico</h2>
    <div class="tech-stack">
      <span class="tech-badge">Next.js 16</span>
      <span class="tech-badge">React 19</span>
      <span class="tech-badge">TypeScript</span>
      <span class="tech-badge">Supabase</span>
      <span class="tech-badge">PostgreSQL</span>
      <span class="tech-badge">Tailwind CSS v4</span>
      <span class="tech-badge">shadcn/ui</span>
      <span class="tech-badge">Vercel AI SDK</span>
      <span class="tech-badge">OpenAI GPT-4</span>
      <span class="tech-badge">Resend</span>
      <span class="tech-badge">WhatsApp API</span>
    </div>
    
    <h3>Características Técnicas:</h3>
    <ul>
      <li>✅ Arquitectura moderna basada en React Server Components</li>
      <li>✅ Base de datos PostgreSQL con Row Level Security (RLS)</li>
      <li>✅ Autenticación segura con Supabase Auth</li>
      <li>✅ APIs RESTful y Server Actions</li>
      <li>✅ Sistema de permisos granular por módulo</li>
      <li>✅ Responsive design para móviles y tablets</li>
      <li>✅ Modo oscuro completo</li>
      <li>✅ Internacionalización preparada</li>
      <li>✅ Optimización de performance y SEO</li>
    </ul>
  </div>

  <div class="section">
    <h2>🔐 Seguridad y Cumplimiento</h2>
    <ul>
      <li>🔒 Autenticación multi-factor disponible</li>
      <li>🔒 Row Level Security (RLS) en base de datos</li>
      <li>🔒 Encriptación de datos sensibles</li>
      <li>🔒 Auditoría completa de cambios</li>
      <li>🔒 Backup automático diario</li>
      <li>🔒 Cumplimiento GDPR y LOPD</li>
      <li>🔒 Políticas de contraseñas robustas</li>
      <li>🔒 Sesiones seguras con tokens JWT</li>
    </ul>
  </div>

  <div class="section">
    <h2>💡 Ventajas Competitivas</h2>
    
    <div class="highlight">
      <strong>✨ Especialmente Diseñado para Colombia</strong>
      <ul>
        <li>Cálculos de nómina según legislación colombiana vigente</li>
        <li>Seguridad social: EPS, AFP, ARL, Caja de Compensación</li>
        <li>Liquidaciones de cesantías, primas y vacaciones</li>
        <li>Preparado para facturación electrónica DIAN</li>
        <li>Formatos de documentos colombianos (CC, NIT, RUT)</li>
      </ul>
    </div>

    <ul>
      <li>⚡ 100% en la nube - Acceso desde cualquier lugar</li>
      <li>⚡ Interfaz moderna e intuitiva - Curva de aprendizaje mínima</li>
      <li>⚡ Integración completa - Todos los módulos conectados</li>
      <li>⚡ Escalable - Crece con tu negocio</li>
      <li>⚡ Soporte en español - Atención personalizada</li>
      <li>⚡ Actualizaciones constantes - Nuevas funcionalidades cada mes</li>
      <li>⚡ API abierta - Integración con otros sistemas</li>
    </ul>
  </div>

  <div class="section">
    <h2>👥 Usuarios del Sistema</h2>
    
    <h3>Portal Administrativo</h3>
    <p>Panel completo para administradores y empleados con acceso basado en permisos granulares.</p>
    
    <h3>Portal del Cliente</h3>
    <ul>
      <li>Ver facturas y estado de cuenta</li>
      <li>Descargar documentos</li>
      <li>Solicitar cotizaciones</li>
      <li>Chat de soporte</li>
      <li>Gestión de créditos</li>
    </ul>
    
    <h3>Portal del Empleado</h3>
    <ul>
      <li>Ver recibos de nómina</li>
      <li>Marcar asistencia con QR</li>
      <li>Solicitar permisos y vacaciones</li>
      <li>Ver préstamos y saldo</li>
      <li>Actualizar información personal</li>
    </ul>
  </div>

  <div class="section">
    <h2>📈 Casos de Uso</h2>
    <p>Kyros ERP es ideal para:</p>
    <ul>
      <li>🏪 Comercios y tiendas retail</li>
      <li>📦 Distribuidoras y mayoristas</li>
      <li>🏭 Pequeñas y medianas industrias</li>
      <li>🛠️ Empresas de servicios</li>
      <li>🍽️ Restaurantes y cafeterías</li>
      <li>💼 Empresas de consultoría</li>
      <li>🚚 Empresas de logística</li>
      <li>💻 Startups en crecimiento</li>
    </ul>
  </div>

  <div class="section">
    <h2>🎓 Capacitación y Soporte</h2>
    <ul>
      <li>📚 Documentación completa en español</li>
      <li>🎥 Videos tutoriales paso a paso</li>
      <li>💬 Chat de soporte en vivo</li>
      <li>📧 Soporte por email</li>
      <li>🤖 Asistente IA con guías contextuales</li>
      <li>📱 Soporte por WhatsApp</li>
      <li>🏫 Sesiones de capacitación personalizadas</li>
      <li>📖 Botones de ayuda en cada módulo</li>
    </ul>
  </div>

  <div class="section">
    <h2>🚀 Próximas Funcionalidades</h2>
    <p>Roadmap de desarrollo:</p>
    <ul>
      <li>📱 Aplicación móvil nativa (iOS y Android)</li>
      <li>🧾 Facturación electrónica DIAN</li>
      <li>🏦 Integración con bancos colombianos</li>
      <li>📊 Business Intelligence avanzado</li>
      <li>🤖 Más funcionalidades de IA</li>
      <li>🌐 Multi-empresa y multi-sede</li>
      <li>💳 Integración con pasarelas de pago</li>
      <li>📧 Marketing automation</li>
    </ul>
  </div>

  <div class="footer">
    <h3>¿Interesado en Kyros ERP?</h3>
    <p class="contact">📧 Email: info@kyroserp.com</p>
    <p class="contact">📱 WhatsApp: +57 300 123 4567</p>
    <p class="contact">🌐 Web: www.kyroserp.com</p>
    <p class="contact" style="margin-top: 20px; font-size: 12px; color: #999;">
      © 2025 Kyros ERP & CRM - Todos los derechos reservados
    </p>
  </div>
</body>
</html>
  `

  return content
}
