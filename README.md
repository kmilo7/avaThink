# avaThink

Muro anónimo de avatares para que un grupo deje mensajes divertidos y profundos sobre cómo percibe a cada compañero.

## Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS
- **Base de datos, Auth y tiempo real:** Supabase (Row Level Security + Realtime)
- **Exportación PNG:** `html-to-image`
- **Tipografía:** JetBrains Mono (`next/font/google`)
- **Despliegue:** GitHub → Vercel

## Capturas

> Agrega tus capturas en `docs/` y enlázalas aquí cuando publiques el tablero.

- **Tablero público (`/`):** panel superior con el avatar seleccionado (`[ WORDS_ZONE ]` y `[ MEME_ZONE ]`), botón `EXPORTAR` y cuadrícula responsive de avatares (2 columnas en móvil, 4 en escritorio).
- **Modal de escritura:** recuadro centrado con desenfoque de fondo, contador de 280 caracteres, aviso de respeto y botones `GUARDAR` / `CANCELAR`.
- **Modo admin (`/admin` + `AdminBar`):** inicio de sesión con Supabase Auth, interruptor `EDICIÓN ON/OFF` en tiempo real y botón `BORRAR` por mensaje.
- **Exportación PNG (`nombre-muro.png`):** tarjeta de `1080px` generada con `pixelRatio: 2`.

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
2. Ejecuta `supabase/schema.sql` en el **SQL Editor** de Supabase (ajustando tu correo y la lista de avatares en `public/avatars/`).
3. Instala dependencias y levanta el servidor local:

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
3. Verifica que los avatares estén en `public/avatars/` para que se sirvan desde el mismo dominio y el export PNG funcione correctamente.
4. Ejecuta el deploy desde Vercel. Para moderar o activar/desactivar la edición, entra a `/admin`.
