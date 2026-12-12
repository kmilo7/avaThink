# `avaThink`

Web para que un grupo se deje mensajes anónimos, divertidos y profundos, sobre cómo percibe a cada compañero. Proyecto final de curso de soporte TI y pieza de portafolio. A futuro: herramienta de interacción para equipos de trabajo.

> **Instrucción para Cursor:** lee este archivo completo, pero implementa **solo la fase que se te pida**. No avances a la siguiente. Explica cada cambio paso a paso, con bloques `if/elif` explícitos antes que código comprimido.

---

## 1. Decisiones de producto (ya tomadas)

- Los mensajes son **anónimos**: no existe campo de autor.
- Los participantes entran por un **link público, sin login**.
- Solo el **admin** (una persona) inicia sesión. Lo hace en `/admin` y vuelve a `/`, donde aparece una barra de admin.
- El admin tiene un interruptor **EDICIÓN ON/OFF**. Con edición OFF, los botones de escribir no se ven. Con ON, aparecen en tiempo real para todos.
- Dos zonas por avatar: **words zone** (blanco) y **meme zone** (azul eléctrico). En v1 ambas son solo texto.
- Máximo 280 caracteres por mensaje y 30 mensajes por zona de cada avatar.
- El admin puede borrar mensajes.
- Cada persona puede **exportar un PNG** de su avatar con todo lo que le escribieron (el export funciona siempre, con edición ON u OFF).
- La actividad dura un día. Después se puede reactivar con el interruptor.

## 2. Stack

| Pieza | Tecnología |
|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS |
| Base de datos, login admin y tiempo real | Supabase (plan gratis) |
| Exportar PNG | `html-to-image` |
| Fuente | JetBrains Mono (Google Fonts) |
| Código y despliegue | GitHub → Vercel |

## 3. Estilo visual

Consola moderna: sobrio, rectangular, nada saturado.

| Uso | Color |
|---|---|
| Fondo | `#070B14` |
| Paneles | `#0D1424` |
| Bordes | `#1B2A4A` |
| Texto normal | `#C9D6F2` |
| Texto fuerte / words zone | `#FFFFFF` |
| Meme zone (bordes y brillo) | `#2F6BFF` |
| Meme zone (texto) | `#7FA6FF` |
| Errores / borrar | `#FF4D4D` (solo para eso) |

Reglas:

- Esquinas rectas (`border-radius: 0`), bordes de 1px, sin degradados ni sombras suaves.
- Etiquetas tipo `[ WORDS_ZONE ]` y `[ MEME_ZONE ]`, cursor parpadeante `_` en el campo de texto.
- Líneas de escaneo (scanlines) muy tenues como textura de fondo.
- El modal desenfoca el fondo (`backdrop-filter: blur`), y su recuadro es blanco (words) o azul (meme).
- Debe verse bien en móvil: 2 columnas en pantallas chicas, 4 en escritorio.

## 4. Estructura del proyecto

```
avatar-wall/
├─ PLAN.md
├─ supabase/schema.sql
├─ public/avatars/              # PNG cuadrados 1:1 (nombre_apellido.png)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx
│  │  ├─ globals.css
│  │  ├─ page.tsx               # tablero público
│  │  └─ admin/page.tsx         # login del admin
│  ├─ components/
│  │  ├─ ZonePanel.tsx          # panel superior: avatar grande + words + memes
│  │  ├─ AvatarGrid.tsx
│  │  ├─ AvatarCard.tsx         # avatar + botón blanco + botón azul
│  │  ├─ MessageModal.tsx       # escribir, guardar o cancelar
│  │  ├─ AdminBar.tsx           # visible solo con sesión: interruptor + borrar
│  │  └─ ExportCard.tsx         # plantilla oculta que se convierte en PNG
│  └─ lib/
│     ├─ supabase.ts
│     ├─ types.ts
│     └─ export.ts
└─ .env.local
```

Variables de entorno (en `.env.local` y en Vercel → Settings → Environment Variables):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...     # o "publishable key", según el panel
NEXT_PUBLIC_BOARD_SLUG=curso-soporte-ti
```

**Nunca** uses ni subas la llave `service_role`. `.env.local` va en `.gitignore`.

## 5. Datos

Ver `supabase/schema.sql`: tablas `boards`, `avatars`, `messages`, reglas de seguridad (RLS), límite de mensajes y tiempo real.

---

## 6. Fases de construcción

Haz un commit al terminar cada fase. Si algo se rompe, vuelves atrás.

### Fase 0: Preparación (manual, sin Cursor)

- [ ] Instalar Node.js (LTS) y Git. Crear cuenta de GitHub.
- [ ] Crear proyecto en Supabase.
- [ ] En Supabase → Authentication → Users → **Add user** (tu correo y contraseña).
- [ ] Editar `schema.sql` (tu correo y los nombres de los avatares) y ejecutarlo en SQL Editor.
- [ ] En Supabase → Authentication → configuración de acceso: **desactivar "Allow new users to sign up"**.
- [ ] Renombrar avatares como `nombre-apellido.png` (512×512 aprox.).

### Fase 1: Esqueleto y primer deploy

**Prompt:** *"Lee PLAN.md. Implementa solo la Fase 1: crea el proyecto Next.js con TypeScript y Tailwind, instala la fuente JetBrains Mono, aplica el fondo y los colores de la sección 3, y deja una página con el título del proyecto. Explica cada paso."*

- [ ] Subir a GitHub e importar en Vercel. Verificar que el deploy funciona.

### Fase 2: Interfaz con datos falsos

**Prompt:** *"Fase 2: con un arreglo de avatares y mensajes falsos, crea AvatarGrid, AvatarCard y ZonePanel como en la sección 4. Cada avatar tiene un botón blanco y uno azul. Al hacer clic en un avatar, aparece grande arriba con sus words y memes. Todavía sin Supabase."*

- [ ] Revisar que se ve bien en móvil y escritorio.

### Fase 3: Modal de escritura

**Prompt:** *"Fase 3: crea MessageModal. Al pulsar el botón blanco o azul, desenfoca el fondo y abre al centro un recuadro blanco o azul con textarea (máx. 280, con contador), botón GUARDAR y botón CANCELAR. Al guardar, agrega el mensaje a la lista local de ese avatar. Todavía sin Supabase."*

### Fase 4: Supabase (lectura, escritura y tiempo real)

**Prompt:** *"Fase 4: conecta Supabase con src/lib/supabase.ts. Carga el board por NEXT_PUBLIC_BOARD_SLUG, sus avatares y mensajes. Guardar inserta en* `messages`*. Suscríbete a cambios en tiempo real de* `messages` *y* `boards`*. Los botones de escribir solo se muestran si* `boards.editing_enabled` *es true. Maneja errores (por ejemplo, el límite de 30)."*

- [ ] Probar en dos navegadores a la vez.

### Fase 5: Modo admin

**Prompt:** *"Fase 5: crea /admin con login por correo y contraseña (Supabase Auth). Al iniciar sesión, redirige a* `/`*. Si hay sesión, muestra AdminBar con interruptor EDICIÓN ON/OFF (actualiza* `boards.editing_enabled`*) y botón para borrar cualquier mensaje. Sin sesión, no se muestra nada de admin."*

- [ ] Probar: edición OFF = sin botones para todos. ON = aparecen al instante.

### Fase 6: Exportar PNG

**Prompt:** *"Fase 6: crea ExportCard (ancho fijo 1080px, alto automático) con el avatar, su nombre, todas sus words y memes en el estilo de la sección 3, y un pie con el nombre del curso y la fecha. Renderízala fuera de pantalla (no con display:none). Con html-to-image y pixelRatio 2, espera a* `document.fonts.ready` *y descarga* `nombre-muro.png`*. Agrega el botón EXPORTAR en el panel superior."*

- [ ] Las imágenes deben servirse desde el mismo dominio, o el PNG sale incompleto.

### Fase 7: Pulido

**Prompt:** *"Fase 7: agrega estados de carga y de error, aviso de respeto en el modal, scanlines tenues, animaciones sutiles de entrada y favicon. Escribe un README con capturas, el stack y cómo desplegarlo."*

---

## 7. Reactivar la actividad más adelante

1. Si Supabase pausó el proyecto por inactividad, restaurarlo desde su panel.
2. Entrar a `/admin`, iniciar sesión y volver a `/`.
3. Activar EDICIÓN ON, compartir el link y, al terminar, EDICIÓN OFF.

## 8. Ideas para el futuro (equipos de trabajo)

- Ruta por tablero: `/b/[slug]`.
- Registro de usuarios y un tablero por equipo con invitación por enlace.
- Zonas configurables (reconocimientos, feedback, ideas).
- Imágenes o GIFs en la meme zone con Supabase Storage.
- Cierre automático de la edición a una hora definida.

## 9. Reglas para Cursor (copiar a `.cursor/rules/project.mdc`)

```
---
description: Reglas del proyecto avatar-wall
alwaysApply: true
---
- Stack: Next.js (App Router), TypeScript, Tailwind, Supabase, html-to-image.
- Lee PLAN.md. Implementa solo la fase solicitada.
- Estilo: consola oscura, esquinas rectas, JetBrains Mono, colores de la sección 3 de PLAN.md. Sin degradados ni sombras suaves.
- Los mensajes son anónimos: nunca agregues campo de autor.
- La seguridad vive en las reglas RLS de Supabase, no solo en la interfaz.
- Nunca uses ni expongas la llave service_role.
- Explica cada cambio paso a paso, con bloques if/elif explícitos antes que código comprimido. Lenguaje conciso y conversacional.
```
