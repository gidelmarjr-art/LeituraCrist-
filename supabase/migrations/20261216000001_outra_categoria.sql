-- Categoria escrita pela pessoa quando ela escolhe "Outra" no formulário.
-- Nesse caso category_id fica nulo.
alter table public.books
  add column custom_category text check (length(trim(custom_category)) between 1 and 60);
