# avaThink

Muro anónimo de avatares estilo consola para que un grupo o equipo deje mensajes divertidos y profundos sobre cómo percibe a cada compañero, con actualizaciones en tiempo real y exportación a PNG.

## Características

- **Puerta de entrada (`EntryGate`):** pantalla de arranque estilo consola que solicita un código de acceso validado en Supabase (`check_access_code` RPC), guardado en `sessionStorage` y omitido para sesiones de administrador o `/admin`.
- **Tablero en tiempo real (`/`):**
  - Barra de estadísticas (`StatsStrip`) con total de avatares, mensajes y estado de edición (`OPEN` / `CLOSED`).
  - Ticker de actividad reciente (`ActivityTicker`) y resaltado en la tarjeta del avatar cuando recibe un mensaje nuevo.
  - Cuadrícula responsive (2 columnas en móvil, 4 en escritorio) con vista detallada en modal (`ViewModal`) para leer `[ WORDS_ZONE ]` y `[ MEME_ZONE ]`.
- **Mensajes anónimos (`MessageModal`):** sin campo de autor, máximo 280 caracteres por mensaje, límite de 30 mensajes por zona (enforced en base de datos), trampa de foco accesible y aviso de respeto.
- **Modo administrador (`/admin`):**
  - Autenticación con Supabase Auth.
  - `AdminBar` para alternar `EDIT ON` / `EDIT OFF` en tiempo real, abrir `[ AVATARS ]` o cerrar sesión (`[ EXIT ]`).
  - Moderación para eliminar mensajes individuales desde `ViewModal`.
  - `AvatarManager` para agregar nuevos integrantes (validando en el navegador `PNG`, `512x512` px y máximo `1 MB`, subiendo a Supabase Storage) o eliminarlos con confirmación en página.
- **Exportación PNG (`ExportCard`):** genera y descarga `nombre-muro.png` (`1080px` de ancho, `pixelRatio: 2`) esperando fuentes e imágenes del mismo dominio o de Supabase Storage.
- **Accesibilidad y estilo:** paleta consola oscura (`#070B14`, `#0D1424`, `#183538`, `#FFFFFF`), scanlines tenues, `:focus-visible` y soporte para `prefers-reduced-motion`.

## Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Backend / Tiempo real / Auth / Storage:** Supabase (PostgreSQL + RLS + Realtime + Storage)
- **Exportación PNG:** `html-to-image`
- **Tipografía:** JetBrains Mono (`next/font/google`)
- **Despliegue:** GitHub → Vercel

## Estructura principal

```text
avaThink/
├─ public/avatars/              # Avatares iniciales (PNG 512x512)
├─ supabase/schema.sql          # Tablas, RLS, triggers, realtime y check_access_code
└─ src/
   ├─ app/
   │  ├─ page.tsx               # Tablero principal
   │  ├─ admin/page.tsx         # Login de administrador
   │  ├─ layout.tsx             # Fuente, metadata y SiteFooter
   │  └─ globals.css            # Tema consola, scanlines y accesibilidad
   ├─ components/
   │  ├─ EntryGate.tsx          # Boot + validación de código de acceso
   │  ├─ StatsStrip.tsx         # Resumen de avatares, mensajes y estado
   │  ├─ ActivityTicker.tsx     # Feed efímero de actividad en tiempo real
   │  ├─ AvatarGrid.tsx         # Cuadrícula de avatares
   │  ├─ AvatarCard.tsx         # Tarjeta con VIEW y botones WORDS / MEME
   │  ├─ ViewModal.tsx          # Modal de lectura, exportación y borrado admin
   │  ├─ MessageModal.tsx       # Modal de escritura anónima
   │  ├─ AdminBar.tsx           # Controles de administrador
   │  ├─ AvatarManager.tsx      # Alta y baja de avatares (Storage + DB)
   │  ├─ ExportCard.tsx         # Plantilla oculta para generar el PNG
   │  └─ SiteFooter.tsx         # Pie de página con enlaces del autor
   ├─ hooks/
   │  ├─ useBoardData.ts        # Carga de tablero, avatares y mensajes
   │  ├─ useBoardRealtime.ts    # Suscripciones a boards, avatars y messages
   │  └─ useAdminSession.ts     # Sesión admin, edición, borrado y Storage
   └─ lib/
      ├─ supabase.ts            # Cliente público (anon key)
      ├─ board-mappers.ts       # Mappers de filas y helpers de estado
      ├─ export.ts              # Generación y descarga del PNG
      ├─ labels.ts              # Etiquetas centralizadas de la interfaz
      └─ types.ts               # Tipos TypeScript
```

## Variables de entorno

Crea un archivo `.env.local` en la raíz (ignorado por Git):

```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_llave_anon_o_publishable
NEXT_PUBLIC_BOARD_SLUG=curso-soporte-ti
```

> Nunca uses ni expongas la llave `service_role`. La seguridad vive en las políticas RLS definidas en `supabase/schema.sql`.

## Desarrollo local

1. Crea el proyecto en Supabase, crea el usuario administrador en **Authentication → Users → Add user** y desactiva **Allow new users to sign up**.
2. Ejecuta `supabase/schema.sql` en el **SQL Editor** de Supabase (ajustando el correo del admin, la lista de avatares y el código de acceso en `board_secrets`).
3. Si vas a subir nuevos avatares desde el panel admin, asegúrate de tener creado el bucket público `avatars` en **Supabase Storage** con sus políticas para usuarios autenticados.
4. Instala dependencias y levanta el servidor local:

```bash
npm install
npm run dev
```

## Despliegue en Vercel

1. Sube el repositorio a GitHub e impórtalo en Vercel.
2. Configura las tres variables de entorno en **Vercel → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_BOARD_SLUG`
3. Verifica que los avatares locales estén en `public/avatars/` y que `next.config.ts` mantenga `images.remotePatterns` apuntando a tu host de Supabase para las imágenes del bucket `avatars`.
4. Ejecuta el deploy desde Vercel. Para administrar el tablero, entra a `/admin`.
