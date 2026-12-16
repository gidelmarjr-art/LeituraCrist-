-- O mesmo livro não pode ser cadastrado duas vezes. Conta como o mesmo quando
-- título e autor são iguais, sem diferenciar acentos, maiúsculas, espaços e pontuação.

create or replace function public.book_key(value text)
returns text
language sql
immutable
strict
set search_path = ''
as $$
  select regexp_replace(
    lower(translate(
      normalize(value, nfc),
      'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
      'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN'
    )),
    '[^a-z0-9]', '', 'g'
  );
$$;
grant execute on function public.book_key(text) to anon, authenticated;

-- Apaga as cópias que já existem, deixando uma de cada: de preferência a que
-- tem capa e, entre iguais, a mais antiga.
delete from public.books
where id in (
  select id
  from (
    select id, row_number() over (
      partition by public.book_key(title), public.book_key(author)
      order by (cover_url is null), created_at, id
    ) as copy
    from public.books
  ) ranked
  where copy > 1
);

create unique index books_unique_title_author
on public.books (public.book_key(title), public.book_key(author));
