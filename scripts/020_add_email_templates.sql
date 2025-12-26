-- Insertar plantillas de email predefinidas para campañas de CRM
-- Solo se insertan si no existen (usando ON CONFLICT DO NOTHING)

INSERT INTO crm_email_templates (id, name, subject, body, category, is_active, created_at, updated_at)
VALUES
  (
    gen_random_uuid(),
    'Bienvenida a Nuevos Clientes',
    '¡Bienvenido a nuestra familia! 🎉',
    'Estimado/a {nombre},

¡Gracias por confiar en nosotros! Estamos encantados de darte la bienvenida como nuevo cliente.

En nuestra empresa nos comprometemos a brindarte:
• Productos y servicios de la más alta calidad
• Atención personalizada
• Soporte continuo

Si tienes alguna pregunta, no dudes en contactarnos.

¡Esperamos poder servirte pronto!

Saludos cordiales,
El equipo de Kyros',
    'Bienvenida',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Promoción de Temporada',
    '🔥 ¡Ofertas especiales solo para ti!',
    'Hola {nombre},

¡Tenemos ofertas increíbles esperándote!

Durante esta temporada, disfruta de descuentos exclusivos en toda nuestra línea de productos.

📌 Beneficios especiales:
• Hasta 30% de descuento
• Envío gratis en compras mayores
• Garantía extendida

No dejes pasar esta oportunidad. ¡Las ofertas son por tiempo limitado!

Visítanos o contáctanos para más información.

Atentamente,
El equipo de Kyros',
    'Promociones',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Recordatorio de Pago',
    'Recordatorio amigable sobre tu cuenta',
    'Estimado/a {nombre},

Esperamos que te encuentres bien. Te escribimos para recordarte que tienes un saldo pendiente en tu cuenta.

Te invitamos a regularizar tu situación a la brevedad posible para seguir disfrutando de todos nuestros servicios sin interrupciones.

Si ya realizaste el pago, por favor ignora este mensaje.

¿Tienes dudas? Estamos aquí para ayudarte.

Saludos cordiales,
Departamento de Cobranzas
Kyros',
    'Cobranzas',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Agradecimiento por Compra',
    '¡Gracias por tu compra! 🙏',
    'Hola {nombre},

¡Gracias por tu reciente compra!

Tu confianza es muy importante para nosotros. Esperamos que disfrutes de tu pedido.

Recuerda que estamos disponibles para cualquier consulta o soporte que necesites.

¿Te gustó nuestra atención? ¡Nos encantaría conocer tu opinión!

Hasta pronto,
El equipo de Kyros',
    'Post-Venta',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Lanzamiento de Producto',
    '🚀 ¡Nuevo producto disponible!',
    'Hola {nombre},

¡Tenemos grandes noticias! Acabamos de lanzar un nuevo producto que sabemos te va a encantar.

Características principales:
• Innovador diseño
• Alta calidad
• Precio competitivo

Sé de los primeros en conocerlo y aprovecha nuestro precio de lanzamiento.

¡No te lo pierdas!

Saludos,
El equipo de Kyros',
    'Lanzamientos',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Encuesta de Satisfacción',
    'Tu opinión es muy importante para nosotros',
    'Estimado/a {nombre},

En Kyros nos esforzamos por mejorar constantemente y tu opinión es fundamental para lograrlo.

¿Podrías dedicarnos unos minutos para contarnos sobre tu experiencia con nosotros?

Tu retroalimentación nos ayuda a:
• Mejorar nuestros productos
• Optimizar nuestro servicio
• Crear una mejor experiencia para ti

¡Gracias por tu tiempo y confianza!

Atentamente,
El equipo de Kyros',
    'Feedback',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Feliz Cumpleaños',
    '🎂 ¡Feliz cumpleaños de parte de Kyros!',
    '¡Feliz cumpleaños, {nombre}! 🎉

En este día tan especial, queremos desearte lo mejor.

Como regalo de cumpleaños, te ofrecemos un descuento especial del 15% en tu próxima compra.

Usa el código: CUMPLE15

¡Que tengas un excelente día!

Con cariño,
El equipo de Kyros',
    'Ocasiones Especiales',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Reactivación de Cliente',
    '¡Te extrañamos! Vuelve con nosotros',
    'Hola {nombre},

Ha pasado un tiempo desde tu última visita y queríamos saber cómo estás.

¡Te extrañamos! Por eso, queremos darte un incentivo especial para que vuelvas:

🎁 20% de descuento en tu próxima compra

Esperamos verte pronto.

Saludos cordiales,
El equipo de Kyros',
    'Reactivación',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Newsletter Mensual',
    '📰 Novedades del mes - Kyros',
    'Hola {nombre},

¡Bienvenido al boletín mensual de Kyros!

Este mes tenemos para ti:

📌 Noticias de la empresa
• Nuevos productos disponibles
• Mejoras en nuestros servicios

💡 Consejos útiles
• Tips para aprovechar mejor nuestros productos

🎯 Ofertas exclusivas
• Promociones especiales solo para suscriptores

¡Gracias por ser parte de nuestra comunidad!

Saludos,
El equipo de Kyros',
    'Newsletter',
    true,
    NOW(),
    NOW()
  ),
  (
    gen_random_uuid(),
    'Invitación a Evento',
    '📅 ¡Estás invitado a un evento especial!',
    'Estimado/a {nombre},

¡Tienes una invitación exclusiva!

Te invitamos a participar en nuestro próximo evento donde podrás:
• Conocer nuestras últimas novedades
• Networking con otros profesionales
• Disfrutar de beneficios exclusivos

Fecha: [FECHA DEL EVENTO]
Lugar: [LUGAR DEL EVENTO]
Hora: [HORA DEL EVENTO]

¡Confirma tu asistencia y no te lo pierdas!

Esperamos verte ahí,
El equipo de Kyros',
    'Eventos',
    true,
    NOW(),
    NOW()
  )
ON CONFLICT DO NOTHING;
