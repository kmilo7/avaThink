-- =====================================================================
-- MURO DE AVATARES · schema.sql
-- Ejecutar completo en Supabase → SQL Editor → New query → Run
-- ANTES: crea tu usuario admin en Authentication → Users → Add user
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. TABLAS
-- ---------------------------------------------------------------------

-- Un "board" es un tablero (hoy: tu curso; mañana: un equipo de trabajo)
create table boards (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  editing_enabled boolean not null default false,   -- el interruptor del admin
  owner_id uuid not null references auth.users(id), -- el admin (tú)
  created_at timestamptz not null default now()
);

-- Los compañeros que aparecen en el tablero
create table avatars (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references boards(id) on delete cascade,
  name text not null,
  image_url text not null,           -- ej: /avatars/camilo.png
  position int not null default 0    -- orden en la cuadrícula
);

-- Mensajes anónimos (no hay columna de autor a propósito)
create table messages (
  id uuid primary key default gen_random_uuid(),
  avatar_id uuid not null references avatars(id) on delete cascade,
  zone text not null check (zone in ('words', 'meme')),
  content text not null check (char_length(btrim(content)) between 1 and 280),
  created_at timestamptz not null default now()
);

create index avatars_board_position_idx on avatars (board_id, position);
create index messages_avatar_zone_idx on messages (avatar_id, zone, created_at desc);

-- ---------------------------------------------------------------------
-- 2. SEGURIDAD (Row Level Security)
-- La llave "anon" de Supabase es pública por diseño; estas reglas
-- son lo que realmente protege los datos.
-- ---------------------------------------------------------------------

alter table boards   enable row level security;
alter table avatars  enable row level security;
alter table messages enable row level security;

-- BOARDS: todos leen; solo el dueño modifica (activar/desactivar edición)
create policy "boards_read_all" on boards
  for select using (true);

create policy "boards_owner_update" on boards
  for update to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- AVATARS: todos leen; solo el dueño del board agrega/edita/borra
create policy "avatars_read_all" on avatars
  for select using (true);

create policy "avatars_owner_write" on avatars
  for all to authenticated
  using (exists (
    select 1 from boards b
    where b.id = avatars.board_id and b.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from boards b
    where b.id = avatars.board_id and b.owner_id = auth.uid()
  ));

-- MESSAGES: todos leen
create policy "messages_read_all" on messages
  for select using (true);

-- MESSAGES: cualquiera (sin login) puede escribir SOLO si la edición está abierta
create policy "messages_insert_when_open" on messages
  for insert to anon, authenticated
  with check (exists (
    select 1
    from avatars a
    join boards b on b.id = a.board_id
    where a.id = messages.avatar_id
      and b.editing_enabled = true
  ));

-- MESSAGES: solo el dueño del board puede borrar (moderación)
create policy "messages_owner_delete" on messages
  for delete to authenticated
  using (exists (
    select 1
    from avatars a
    join boards b on b.id = a.board_id
    where a.id = messages.avatar_id
      and b.owner_id = auth.uid()
  ));

-- ---------------------------------------------------------------------
-- 3. LÍMITE ANTI-SPAM: máximo 30 mensajes por zona de cada avatar
-- ---------------------------------------------------------------------

create or replace function enforce_message_cap()
returns trigger
language plpgsql
as $$
begin
  if (
    select count(*) from messages
    where avatar_id = new.avatar_id and zone = new.zone
  ) >= 30 then
    raise exception 'Límite de mensajes alcanzado para esta zona';
  end if;
  return new;
end;
$$;

create trigger messages_cap
  before insert on messages
  for each row execute function enforce_message_cap();

-- ---------------------------------------------------------------------
-- 4. TIEMPO REAL (para que los mensajes y el interruptor se vean al instante)
-- ---------------------------------------------------------------------

alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table boards;

-- ---------------------------------------------------------------------
-- 5. DATOS INICIALES (ajusta correo y avatares, luego ejecuta)
-- ---------------------------------------------------------------------

insert into boards (slug, name, owner_id)
values (
  'curso-soporte-ti',
  'Curso Soporte TI',
  (select id from auth.users where email = 'TU_CORREO@ejemplo.com')
);

-- Un insert por avatar (o uno solo con varias filas). Las imágenes viven en public/avatars/
insert into avatars (board_id, name, image_url, position)
select b.id, v.name, v.image_url, v.position
from boards b,
(values
  ('Andres Sandoval',      '/avatars/andres_sandoval.png',      1),
  ('Arturo Llanos',        '/avatars/arturo_llanos.png',        2),
  ('Betzabeth Araya',      '/avatars/betzabeth_araya.png',      3),
  ('Brayan Morales',       '/avatars/brayan_morales.png',       4),
  ('Camilo Mesa',          '/avatars/camilo_mesa.png',          5),
  ('Cesar Gómez',          '/avatars/cesar_gomez.png',          6),
  ('Cristian Gómez',       '/avatars/cristian_gomez.png',       7),
  ('Danna Potosi',         '/avatars/danna_potosi.png',         8),
  ('David Marín',          '/avatars/david_marin.png',          9),
  ('David Suárez',         '/avatars/david_suarez.png',         10),
  ('Dilan Sánchez',        '/avatars/dilan_sanchez.png',        11),
  ('Eliana Ramírez',       '/avatars/eliana_ramirez.png',       12),
  ('Emanuelle Vélez',      '/avatars/emanuelle_velez.png',      13),
  ('Etianne Vega',         '/avatars/etianne_vega.png',         14),
  ('Guillermo Villalobos', '/avatars/guillermo_villalobos.png', 15),
  ('Ignacio Gutiérrez',    '/avatars/ignacio_gutierrez.png',    16),
  ('Ivana Tao',            '/avatars/ivana_tao.png',            17),
  ('Jeremy Fallas',        '/avatars/jeremy_fallas.png',        18),
  ('Jimena Jiménez',       '/avatars/jimena_jimenez.png',       19),
  ('Moises Ariza',         '/avatars/moises_ariza.png',         20),
  ('Jose Hernández',       '/avatars/jose_hernandez.png',       21),
  ('Juan Paipilla',        '/avatars/juan_paipilla.png',        22),
  ('Karen Cardona',        '/avatars/karen_cardona.png',        23),
  ('Karol Pico',           '/avatars/karol_pico.png',           24),
  ('Kevin Moreno',         '/avatars/kevin_moreno.png',         25),
  ('Livan Cantillo',       '/avatars/livan_cantillo.png',       26),
  ('Luis Bravo',           '/avatars/luis_bravo.png',           27),
  ('Manuel Alfaro',        '/avatars/manuel_alfaro.png',        28),
  ('Marvin Montero',       '/avatars/marvin_montero.png',       29),
  ('Miguel Torres',        '/avatars/miguel_torres.png',        30),
  ('Nilson González',      '/avatars/nilson_gonzalez.png',      31),
  ('Pablo Castañeda',      '/avatars/pablo_castaneda.png',      32),
  ('Raquel Burgos',        '/avatars/raquel_burgos.png',        33),
  ('Sonia Velandia',       '/avatars/sonia_velandia.png',       34)
) as v(name, image_url, position)
where b.slug = 'curso-soporte-ti';

-- ---------------------------------------------------------------------
-- 6. CÓDIGO DE ACCESO (Fase 9 - nivel 1)
-- ---------------------------------------------------------------------

create table board_secrets (
  board_id uuid primary key references boards(id) on delete cascade,
  access_code text not null
);
alter table board_secrets enable row level security;

create or replace function check_access_code(p_slug text, p_code text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from boards b
    join board_secrets s on s.board_id = b.id
    where b.slug = p_slug
      and lower(s.access_code) = lower(btrim(p_code))
  );
$$;

grant execute on function check_access_code(text, text) to anon, authenticated;

insert into board_secrets (board_id, access_code)
select id, 'CAMBIA_ESTE_CODIGO' from boards where slug = 'curso-soporte-ti';
