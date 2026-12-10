# EDEN SaaS

Plataforma multiclub creada con Next.js, TypeScript, Tailwind y Supabase.

## Ejecutar

```bash
cd /Users/sarahlt/Desktop/eden-saas
npm install
npm run dev
```

Es importante ejecutar primero `cd ...` para entrar en la carpeta del proyecto. EDEN se abre en `http://localhost:3010` para no confundirse con otra aplicación que use el puerto 3000.

La interfaz está disponible en español, inglés, ruso y francés. El selector aparece en la portada, el acceso y el espacio privado; la elección se guarda en el navegador.

## Configuración de Supabase

Pega las claves reales en `.env.local` y configura estas variables en el hosting:

```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_ANON
SUPABASE_SERVICE_ROLE_KEY=TU_CLAVE_SERVICE_ROLE
```

La clave `service_role` es privada: solo se utiliza en acciones del servidor y nunca debe subir a GitHub ni llegar al navegador.

Para recuperar contraseñas en desarrollo, añade `http://localhost:3010/**` a **Authentication → URL Configuration → Redirect URLs** en Supabase. Si accedes a EDEN usando la IP local del ordenador en vez de `localhost`, añade también `http://TU-IP-LOCAL:3010/**`. En producción, configura `NEXT_PUBLIC_SITE_URL` con la URL HTTPS pública y añádela con `/**` a la lista de Redirect URLs. Solicita y abre el enlace desde el mismo navegador y con la misma dirección; después podrás iniciar sesión de nuevo en EDEN.

Ejecuta las migraciones, en orden, desde el editor SQL de Supabase:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_functions.sql`
3. `supabase/migrations/003_tenant_access.sql`
4. `supabase/migrations/004_auth_rls_init_plan.sql`
5. `supabase/migrations/005_inventory_units_currency.sql`
6. `supabase/migrations/006_daily_operations.sql`

La quinta migración añade unidades decimales para inventario y ventas, moneda configurable por club, categorías de productos y campos para conservar el historial importado.
La sexta añade las notas y tareas diarias, protege el registro de fichajes contra jornadas abiertas duplicadas y añade lotes con caducidad, conversiones, pérdidas, retiradas, compras recibidas, ajustes de inventario y resumen financiero. Registra el stock existente como lote inicial sin cambiar sus cantidades. No hay traspasos: el stock de cada club queda aislado. Antes de ejecutar migraciones en una base que ya tiene datos, comprueba cuáles están aplicadas y continúa desde la primera pendiente.
Para registrar ventas con socio obligatorio, aplica también `supabase/migrations/012_sales_with_member.sql` después de las migraciones anteriores. La operación registra la venta y descuenta las existencias en una sola transacción.
Después de aplicarlas, una persona Manager puede configurar la moneda del club y crear categorías y productos desde **Ajustes**.

Después, crea el primer usuario en **Supabase → Authentication → Users**. Copia el correo con el que lo creaste y asígnale el rol `superadmin` y un nombre de usuario único desde el editor SQL:

```sql
update public.profiles
set role = 'superadmin',
    username = 'edenadmin',
    club_id = null,
    active = true
where id = (
  select id from auth.users where email = 'correo-de-la-propietaria@ejemplo.com'
);
```

Confirma que se actualizó con `select username, role from public.profiles where username = 'edenadmin';`. Desde el panel de EDEN podrás crear la cuenta de cada club y activar o suspender su acceso. Al suspenderlo, las políticas RLS dejan de dar acceso a los datos del club.

## Instalar la plataforma web

Tras desplegar EDEN en un dominio HTTPS, cada club inicia sesión con su usuario y contraseña. Se puede instalar como aplicación desde el navegador: en Chrome o Edge, usa **Instalar EDEN**; en macOS Safari, **Archivo → Añadir al Dock**. Esta versión necesita conexión al servidor para funcionar.

La app Electron descrita abajo es solo una versión de prueba local; no es la plataforma multi-club con acceso remoto.

## Contenido unido

- `public/eden`: logo e icono oficiales.
- `EDEN`: aplicación de escritorio instalable para las pruebas locales.
- `legacy-app`: copia anterior de la aplicación Electron.
- `supabase/migrations`: esquema inicial y función de venta.
- `src/app`: aplicación Next.js.

## Aplicación de escritorio

```bash
npm run dev:desktop
```

Este comando abre la web EDEN SaaS dentro de la ventana de escritorio. En desarrollo usa `http://localhost:3010`; si la web no está iniciada, la arranca automáticamente. También reutiliza un servidor EDEN que ya esté funcionando en ese puerto.

Si acabas de cambiar `.env.local`, detén antes el servidor antiguo con `Ctrl+C` en su terminal; así el nuevo proceso carga las variables actualizadas.

La app Electron anterior y sus pantallas locales se conservan como referencia; sus datos todavía no se sincronizan con Supabase. No borres la versión antigua ni la uses para introducir datos nuevos durante esta transición.

No generes todavía los instaladores con `dist:mac` o `dist:win`: una app instalada no puede usar el `localhost` de este ordenador. Para el ordenador de tu compañero, primero hay que publicar EDEN en un servidor HTTPS y poner esa dirección en `config.edenWebUrl` de `EDEN/package.json` antes de crear el instalador. No pongas claves de Supabase en ese campo.
