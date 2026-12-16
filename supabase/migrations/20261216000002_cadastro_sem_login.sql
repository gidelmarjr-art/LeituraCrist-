-- Formulário aberto: quem tem o link cadastra livros sem login.
-- Visitantes só inserem; não editam nem apagam nada.

-- Garante a coluna e a leitura mesmo se a migração anterior não foi executada.
alter table public.books
  add column if not exists custom_category text check (length(trim(custom_category)) between 1 and 60);
grant select on public.books to anon, authenticated;

grant insert (
  title, author, synopsis, cover_url, external_url, category_id, custom_category
) on public.books to anon;

create policy "Livros: formulário cadastra sem login"
on public.books for insert to anon
with check (created_by is null);

create policy "Capas: formulário envia sem login"
on storage.objects for insert to anon
with check (bucket_id = 'capas' and (storage.foldername(name))[1] = 'formulario');
