# Configuración de Email Templates en Supabase

Los templates de email para confirmación de cuenta se encuentran en esta carpeta.

## Archivos

- `confirmation-email.html` - Template HTML con diseño completo
- `confirmation-email.txt` - Template de texto plano como fallback

## Cómo configurar en Supabase

### Opción 1: Dashboard de Supabase (Recomendado)

1. Ve a tu proyecto en [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. En el menú lateral, ve a **Authentication** > **Email Templates**
3. Selecciona **Confirm signup**
4. Copia el contenido de `confirmation-email.html` y pégalo en el editor
5. Asegúrate de que las variables estén correctas:
   - `{{ .ConfirmationURL }}` - URL de confirmación generada por Supabase
   - `{{ .SiteURL }}` - URL de tu sitio
   - `{{ .Token }}` - Token de confirmación
6. Haz clic en **Save**

### Opción 2: Usando Supabase CLI

\`\`\`bash
# Instala Supabase CLI si no lo tienes
npm install -g supabase

# Inicia sesión
supabase login

# Actualiza el template
supabase db remote commit
\`\`\`

### Opción 3: Variables de entorno

Si prefieres usar tu propio servicio de email (Resend), puedes configurar SMTP custom:

\`\`\`env
SMTP_HOST=smtp.resend.com
SMTP_PORT=587
SMTP_USER=resend
SMTP_PASS=your_resend_api_key
SMTP_ADMIN_EMAIL=noreply@tudominio.com
\`\`\`

## Variables disponibles en los templates

Supabase proporciona las siguientes variables que puedes usar:

- `{{ .ConfirmationURL }}` - URL completa para confirmar la cuenta
- `{{ .Token }}` - Token de confirmación
- `{{ .TokenHash }}` - Hash del token
- `{{ .SiteURL }}` - URL de tu sitio (configurado en Supabase)
- `{{ .Email }}` - Email del usuario
- `{{ .RedirectTo }}` - URL de redirección después de confirmar

## Personalización

### Colores del brand

El template usa los colores de Kyros:
- Primary: `#06b6d4` (cyan)
- Secondary: `#3b82f6` (blue)

Para cambiar los colores, busca y reemplaza estos valores en el HTML.

### Logo

Actualmente usa texto "KYROS" con efecto neón. Si quieres usar una imagen:

\`\`\`html
<img src="https://tudominio.com/logo.png" alt="Kyros" style="max-width: 150px;">
\`\`\`

## Testing

Para probar el template:

1. Crea una cuenta de prueba en tu app
2. Revisa el correo de confirmación
3. Verifica que todos los enlaces funcionen
4. Prueba en diferentes clientes de email (Gmail, Outlook, Apple Mail)

## Troubleshooting

### El email no llega

1. Verifica que Supabase Auth esté habilitado
2. Revisa los logs en Supabase Dashboard > Authentication > Users
3. Verifica que el dominio de email esté configurado correctamente

### El template no se aplica

1. Limpia el caché del navegador
2. Verifica que guardaste los cambios en Supabase
3. Crea una nueva cuenta para probar (no uses cuentas existentes)

### Variables no se reemplazan

Asegúrate de usar la sintaxis correcta: `{{ .VariableName }}` (con punto y mayúscula inicial)

## Soporte

Si necesitas ayuda, contacta a soporte@kyros.com
