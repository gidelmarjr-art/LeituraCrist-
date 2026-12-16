-- Leitura em Cristo: tabelas, regras de acesso (RLS) e bucket de capas.

-- Tabelas ---------------------------------------------------------------

create table public.categories (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique
);

create table public.books (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (length(trim(title)) between 1 and 200),
  author       text not null check (length(trim(author)) between 1 and 200),
  synopsis     text check (length(synopsis) <= 5000),
  -- Só http(s): impede links "javascript:" gravados direto pela API.
  cover_url    text check (cover_url ~* '^https?://'),
  external_url text check (external_url ~* '^https?://'),
  category_id  uuid references public.categories (id) on delete restrict,
  level        text check (level in ('iniciante', 'intermediario')),
  -- Se a conta do colaborador for apagada, o livro continua no acervo.
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index books_category_id_idx on public.books (category_id);
create index books_created_by_idx on public.books (created_by);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger books_set_updated_at
before update on public.books
for each row execute function public.set_updated_at();

-- Permissões e RLS --------------------------------------------------------

alter table public.categories enable row level security;
alter table public.books enable row level security;

revoke all on public.categories, public.books from anon, authenticated;
grant select on public.categories, public.books to anon, authenticated;
grant insert, update, delete on public.books to authenticated;

create policy "Categorias: leitura pública"
on public.categories for select to anon, authenticated
using (true);

create policy "Livros: leitura pública"
on public.books for select to anon, authenticated
using (true);

create policy "Livros: colaborador cadastra em seu nome"
on public.books for insert to authenticated
with check (created_by = (select auth.uid()));

-- Para liberar a edição a todos os colaboradores, troque as condições das
-- duas políticas abaixo por (true).
create policy "Livros: autor do cadastro edita"
on public.books for update to authenticated
using (created_by = (select auth.uid()))
with check (created_by = (select auth.uid()));

create policy "Livros: autor do cadastro exclui"
on public.books for delete to authenticated
using (created_by = (select auth.uid()));

-- Capas (Storage) -----------------------------------------------------------
-- Cada colaborador grava somente na pasta com o próprio id: capas/<uid>/...

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('capas', 'capas', true, 3145728, array['image/jpeg', 'image/png', 'image/webp']);

create policy "Capas: colaborador envia"
on storage.objects for insert to authenticated
with check (bucket_id = 'capas' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Capas: colaborador vê as suas"
on storage.objects for select to authenticated
using (bucket_id = 'capas' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Capas: colaborador remove as suas"
on storage.objects for delete to authenticated
using (bucket_id = 'capas' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Categorias iniciais ---------------------------------------------------------

insert into public.categories (name, slug) values
  ('Para recém-convertidos', 'para-recem-convertidos'),
  ('Doutrina básica', 'doutrina-basica'),
  ('Devocional', 'devocional'),
  ('Apologética', 'apologetica'),
  ('Família e casamento', 'familia-e-casamento'),
  ('Juventude', 'juventude'),
  ('Biografias', 'biografias');
