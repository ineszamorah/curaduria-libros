-- La curaduría de Ines: reacciones y recomendaciones
-- Pegar en Supabase > SQL Editor > New query > Run

create table if not exists public.reactions (
  book_id    int  not null,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  reaction   text check (reaction in ('love','notyet','want')),
  rec        text check (char_length(rec) <= 160),
  updated_at timestamptz not null default now(),
  primary key (book_id, user_id)   -- un voto por navegador y libro
);

alter table public.reactions enable row level security;

-- Todo el mundo puede leer
create policy "leer todo" on public.reactions
  for select to anon, authenticated using (true);

-- Cada navegador solo crea, cambia o borra lo suyo
create policy "crear lo mio" on public.reactions
  for insert to authenticated with check (auth.uid() = user_id);
create policy "editar lo mio" on public.reactions
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "borrar lo mio" on public.reactions
  for delete to authenticated using (auth.uid() = user_id);
