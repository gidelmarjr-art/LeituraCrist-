-- Capas dos 16 primeiros livros. As imagens ficam em public/capas, então
-- publique o site antes de executar. Só preenche livros que estão sem capa.

-- No Brasil, "Don't Waste Your Life" saiu com este título.
update public.books
set title = 'Não Jogue Sua Vida Fora'
where title = 'Não Desperdice Sua Vida' and author = 'John Piper';

update public.books as b
set cover_url = 'https://leitura-crist.vercel.app/capas/' || v.file || '.jpg'
from (values
  ('Cristianismo Básico', 'John Stott', 'cristianismo-basico'),
  ('O Conhecimento de Deus', 'J. I. Packer', 'o-conhecimento-de-deus'),
  ('Cristianismo Puro e Simples', 'C. S. Lewis', 'cristianismo-puro-e-simples'),
  ('O Peregrino', 'John Bunyan', 'o-peregrino'),
  ('O Significado do Casamento', 'Timothy Keller', 'o-significado-do-casamento'),
  ('O Refúgio Secreto', 'Corrie ten Boom', 'o-refugio-secreto'),
  ('Não Jogue Sua Vida Fora', 'John Piper', 'nao-jogue-sua-vida-fora'),
  ('A Santidade de Deus', 'R. C. Sproul', 'a-santidade-de-deus'),
  ('O Deus Pródigo', 'Timothy Keller', 'o-deus-prodigo'),
  ('Em Defesa de Cristo', 'Lee Strobel', 'em-defesa-de-cristo'),
  ('Tudo para Ele', 'Oswald Chambers', 'tudo-para-ele'),
  ('Pastoreando o Coração da Criança', 'Tedd Tripp', 'pastoreando-o-coracao-da-crianca'),
  ('Confissões', 'Agostinho de Hipona', 'confissoes'),
  ('A Cruz de Cristo', 'John Stott', 'a-cruz-de-cristo'),
  ('A Fé na Era do Ceticismo', 'Timothy Keller', 'a-fe-na-era-do-ceticismo'),
  ('Celebração da Disciplina', 'Richard J. Foster', 'celebracao-da-disciplina')
) as v (title, author, file)
where b.title = v.title and b.author = v.author and b.cover_url is null;
