# avaThink · Plan v2 (pulido y nuevas ideas)

Continuación de `PLAN.md`. Las fases 1 a 7 están hechas. Mismas reglas de siempre:

> **Instrucción para la IA:** lee `PLAN.md`, `AGENTS.md` y este archivo. Implementa **solo la fase que se te pida**. Explica cada cambio paso a paso, con bloques `if/elif` explícitos. Antes de terminar, corre `npm run build` y arregla cualquier error.

**Hábitos:** un commit por fase, `npm run build` antes de cada push, y probar en el celular antes del día de la actividad.

---

## Fase 8: Orden y salud del código (sin cambios visibles)

Objetivo: dejar el código listo para crecer. `src/app/page.tsx` tiene más de 600 líneas y mezcla datos, tiempo real, sesión de admin y pantalla.

- [ ] Separar la lógica de `page.tsx` en hooks dentro de `src/hooks/`:
  - `useBoardData` (carga del tablero, avatares y mensajes)
  - `useBoardRealtime` (suscripciones y limpieza)
  - `useAdminSession` (sesión, interruptor de edición, borrar)
- [ ] `page.tsx` debe quedar con menos de ~200 líneas, solo armando la pantalla.
- [ ] Respetar `prefers-reduced-motion` en las animaciones (`enter-console`, `blink-caret`).
- [ ] Agregar estilos `:focus-visible` visibles (borde azul) en botones, avatares y campos.
- [ ] En `MessageModal`: atrapar el foco con `Tab` dentro del modal y devolverlo al botón que lo abrió al cerrar.
- [ ] En `supabase/schema.sql`, cambiar el correo real por `TU_CORREO@ejemplo.com`.
- [ ] README: agregar capturas en `docs/` y enlazarlas.

**Prompt:** *"Fase 8 de PLAN-v2.md. Refactoriza page.tsx en los tres hooks indicados sin cambiar el comportamiento visible. Luego agrega prefers-reduced-motion, :focus-visible y trampa de foco en MessageModal. Al final corre npm run build."*

---

## Fase 9: Pantalla de entrada (boot + código de acceso)

Fase 9 de PLAN-v2.md (nivel 1) más gestión de avatares para el admin. Lee PLAN.md, PLAN-v2.md y AGENTS.md. No refactorices page.tsx más de lo necesario. El SQL (check_access_code, bucket "avatars" y sus políticas) ya está ejecutado en Supabase: no lo modifiques.

PARTE A · EntryGate
1. Crea src/components/EntryGate.tsx: animación de arranque estilo consola (líneas que se escriben) y luego "> código de acceso: _" con un campo estilo terminal.
2. Valida con supabase.rpc('check_access_code', { p_slug: getBoardSlug(), p_code: codigo }). Si devuelve true: muestra "ACCESS GRANTED", guarda el acceso en sessionStorage (con try/catch) y muestra el tablero. Si devuelve false: "ACCESO DENIED", un pequeño temblor y permite reintentar. Si hay error de red: mensaje distinto y no guardar nada.
3. No se muestra la pantalla si sessionStorage ya tiene el acceso, si hay sesión de admin de Supabase, o si la ruta es /admin.
4. El tablero no se renderiza hasta pasar la puerta.
5. Respeta prefers-reduced-motion: sin animaciones, texto directo.

PARTE B · Gestión de avatares (solo admin)
6. En AdminBar agrega un botón "[ AVATARES ]" que abre un panel (src/components/AvatarManager.tsx). Solo existe con sesión de admin.
7. Agregar: campo de nombre (1 a 60 caracteres, sin espacios al inicio ni al final) y selector de archivo. Valida en el navegador ANTES de subir: solo image/png, máximo 1 MB y exactamente 512x512 px (leer las dimensiones con new Image() o createImageBitmap). Muestra vista previa y errores claros en español.
8. Al guardar: sube el PNG al bucket "avatars" de Supabase Storage con el nombre `${crypto.randomUUID()}.png` (nunca con el nombre de la persona), obtén la URL con getPublicUrl e inserta la fila en `avatars` con board_id, name, image_url y position = (posición máxima actual + 1). Si falla el insert, borra el archivo recién subido.
9. Eliminar: botón por avatar con confirmación dentro de la página (no window.confirm) que avise que también se borran todos sus mensajes. Borra la fila de `avatars` (los mensajes caen por cascade) y, solo si image_url apunta al bucket "avatars", borra también el archivo de Storage. Los avatares con ruta /avatars/... (archivos del repo) se borran solo de la base de datos.
10. Tiempo real: suscríbete también a INSERT y DELETE de la tabla `avatars` (filtra por board_id en INSERT; en DELETE usa el id del registro viejo) para que todos vean los cambios sin recargar.
11. next.config.ts: agrega images.remotePatterns con el host de NEXT_PUBLIC_SUPABASE_URL y pathname "/storage/v1/object/public/avatars/**".
12. ExportCard: agrega crossOrigin="anonymous" a la <img> para que el PNG exportado funcione con imágenes de Supabase.
13. Mantén el estilo de consola, bordes rectos y los colores de PLAN.md. Nada de esto debe verse sin sesión de admin.

Al final corre npm run build y corrige los errores. No toques .env.local ni escribas llaves en el código.

---

## Fase 10: Mejoras visuales y divertidas (elegir 2 o 3)

| Idea | Qué hace | Esfuerzo |
|---|---|---|
| **Mensajes que se escriben** | Cuando llega un mensaje en tiempo real, aparece "tipeado" y la tarjeta del avatar pulsa en azul un segundo. | Bajo |
| **Contadores por avatar** | Pequeño `W:3 M:5` en cada tarjeta. Opcional: el avatar con más mensajes brilla. | Bajo |
| **Estado vacío con humor** | Si un avatar no tiene mensajes: `// sin datos todavía_` con cursor parpadeante. | Bajo |
| **Buscador y atajos** | Con 34 avatares, una caja de búsqueda (tecla `/`), flechas para cambiar de avatar, `W` y `M` para escribir. | Medio |
| **"¿Quién eres?"** | La primera vez, cada persona elige su avatar (se guarda solo en su navegador, sin base de datos). Su tarjeta queda marcada y su botón EXPORTAR queda destacado. | Medio |
| **Modo revelación** | Durante la actividad se ven solo los contadores; el admin pulsa REVELAR y los mensajes aparecen con efecto de descifrado (letras aleatorias que se resuelven). Es un efecto visual, no una protección. | Medio |
| **Compartir desde el celular** | Botón "Compartir" con la Web Share API para guardar el PNG en la galería o mandarlo por WhatsApp. | Medio |
| **Variantes de exportación** | Elegir entre 2 o 3 diseños de tarjeta y agregar un sello con el total de mensajes. | Medio |

---

## Fase 11: Exportación en celulares (probar antes del día D)

Riesgo conocido: en iPhone (Safari), un PNG muy alto a `pixelRatio: 2` puede fallar por el límite de tamaño del lienzo, y la primera exportación a veces sale con fuentes o imágenes en blanco.

- [ ] Probar la exportación en un iPhone y en un Android con un avatar que tenga ~30 words y ~30 memes.
- [ ] Si falla: reintentar con `pixelRatio: 1` y mostrar un mensaje claro de error.
- [ ] Llamar a `toPng` una vez como "calentamiento" antes de la exportación real.
- [ ] Mostrar el estado `generando...` en el botón mientras se exporta.

**Prompt:** *"Fase 11 de PLAN-v2.md. Endurece src/lib/export.ts: calentamiento previo, reintento con pixelRatio 1 si falla, y estado de carga y de error visible en el botón EXPORTAR."*

---

## Fase 12: Ideas a futuro (equipos de trabajo)

- Zonas configurables (reconocimientos, feedback, ideas).
- Imágenes o GIFs en la meme zone con Supabase Storage.
- Cierre automático de la edición a una hora definida.
