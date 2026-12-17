-- Painel: cada indicação nova fica aguardando análise e só aparece no site
-- depois de aprovada. Quem aprova são as contas listadas em public.admins.
-- Também guarda quantas vezes cada página foi aberta por dia, sem dado pessoal.
--
-- Os livros que já estão no site continuam aprovados.

-- Situação de cada livro -------------------------------------------------------

alter table public.books
  add column if not exists status text not null default 'aprovado'
    check (status in ('pendente', 'aprovado', 'recusado')),
  add column if not exists reviewed_at timestamptz;
alter table public.books alter column status set default 'pendente';
create index if not exists books_status_idx on public.books (status);

-- Um livro recusado pode ser indicado de novo; os outros continuam únicos.
drop index if exists public.books_unique_title_author;
create unique index books_unique_title_author
on public.books (public.book_key(title), public.book_key(author))
where status <> 'recusado';

-- Quem pode usar o painel --------------------------------------------------------

create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

drop policy if exists "Painel: cada conta vê só a si" on public.admins;
create policy "Painel: cada conta vê só a si"
on public.admins for select to authenticated
using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Regras de acesso aos livros -------------------------------------------------------

drop policy if exists "Livros: leitura pública" on public.books;
drop policy if exists "Livros: público vê os aprovados" on public.books;
create policy "Livros: público vê os aprovados"
on public.books for select to anon, authenticated
using (status = 'aprovado' or (select public.is_admin()));

drop policy if exists "Livros: painel revisa" on public.books;
create policy "Livros: painel revisa"
on public.books for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists "Livros: painel exclui" on public.books;
create policy "Livros: painel exclui"
on public.books for delete to authenticated
using ((select public.is_admin()));

-- Só o painel decide a situação. Pelo site, todo livro novo entra como
-- pendente, mesmo que alguém tente mandar outra coisa pela API.
-- Comandos rodados no SQL Editor do Supabase (fora da API) ficam livres.
create or replace function public.guard_book_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') or public.is_admin() then
    if tg_op = 'UPDATE' and new.status is distinct from old.status then
      new.reviewed_at = now();
    end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status = 'pendente';
    new.reviewed_at = null;
  else
    new.status = old.status;
    new.reviewed_at = old.reviewed_at;
  end if;
  return new;
end;
$$;

drop trigger if exists books_guard_status on public.books;
create trigger books_guard_status
before insert or update on public.books
for each row execute function public.guard_book_status();

-- Visitas ---------------------------------------------------------------------------
-- Só o dia, o endereço da página e o total. Nada sobre quem visitou.

create table if not exists public.page_views (
  day   date not null,
  path  text not null check (path ~ '^/[a-z0-9/-]{0,80}$'),
  views integer not null default 0,
  primary key (day, path)
);
alter table public.page_views enable row level security;
revoke all on public.page_views from anon, authenticated;
grant select on public.page_views to authenticated;

drop policy if exists "Visitas: só o painel vê" on public.page_views;
create policy "Visitas: só o painel vê"
on public.page_views for select to authenticated
using ((select public.is_admin()));

create or replace function public.count_view(page text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.page_views (day, path, views)
  values ((now() at time zone 'America/Sao_Paulo')::date, page, 1)
  on conflict (day, path) do update set views = public.page_views.views + 1;
$$;
revoke execute on function public.count_view(text) from public;
grant execute on function public.count_view(text) to anon, authenticated;

-- Para liberar o painel para uma conta, crie o usuário em
-- Authentication > Users > Add user e rode, trocando o e-mail:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'seu-email@exemplo.com';
