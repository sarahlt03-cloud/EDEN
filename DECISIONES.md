# Decisiones iniciales

- **Nombre:** EDEN.
- **Repositorio:** carpeta independiente `eden-saas`, sin tocar la app Electron existente.
- **Arquitectura:** Next.js App Router, Tailwind CSS y Supabase.
- **Base de datos:** una sola base Supabase compartida con aislamiento por `club_id` y RLS.
- **Seguridad:** la clave privada `SUPABASE_SERVICE_ROLE_KEY` solo se usará en acciones del servidor y nunca se expondrá al navegador.
- **Producto:** la versión de producción será la plataforma web alojada e instalable como PWA; la app Electron queda como prototipo local.
- **Acceso de clubs:** una cuenta administradora por club para el piloto, iniciando con nombre de usuario y contraseña; el correo se conserva para recuperación.
- **Suscripciones:** activación y suspensión manual desde el panel superadmin; el estado del club también limita el acceso a sus datos mediante RLS.
