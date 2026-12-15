<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Reglas del proyecto avaThink

- Stack: Next.js (App Router), TypeScript, Tailwind, Supabase, html-to-image.
- Lee PLAN.md. Implementa solo la fase solicitada.
- Estilo: consola oscura, esquinas rectas, JetBrains Mono, colores de la sección 3 de PLAN.md. Sin degradados ni sombras suaves.
- Los mensajes son anónimos: nunca agregues campo de autor.
- La seguridad vive en las reglas RLS de Supabase, no solo en la interfaz.
- Nunca uses ni expongas la llave service_role.
- Explica cada cambio paso a paso, con bloques if/elif explícitos antes que código comprimido. Lenguaje conciso y conversacional.
- Al terminar cada fase, haz commit y push a https://github.com/kmilo7/avaThink.
