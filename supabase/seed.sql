-- OPCIONAL: 16 livros de exemplo, com sinopses escritas para este projeto.
-- Eles entram sem autor do cadastro (created_by nulo): pelo site ninguém pode editá-los,
-- só pelo painel do Supabase. Execute uma única vez, depois da migração.

insert into public.books (title, author, level, synopsis, category_id, created_by)
select v.title, v.author, v.level, v.synopsis, c.id, null
from (values
  ('Cristianismo Básico', 'John Stott', 'iniciante', 'Quem é Jesus, por que precisamos dele e o que significa responder ao seu chamado. Um ponto de partida direto para quem acabou de crer ou ainda está investigando a fé.', 'para-recem-convertidos'),
  ('O Conhecimento de Deus', 'J. I. Packer', 'intermediario', 'Packer mostra a diferença entre saber coisas sobre Deus e conhecê-lo de fato. Cada capítulo apresenta um aspecto do caráter de Deus e suas consequências para a vida diária.', 'doutrina-basica'),
  ('Cristianismo Puro e Simples', 'C. S. Lewis', 'iniciante', 'A partir de palestras transmitidas por rádio durante a Segunda Guerra, Lewis explica e defende aquilo que os cristãos de diferentes tradições têm em comum.', 'apologetica'),
  ('O Peregrino', 'John Bunyan', 'iniciante', 'A jornada de Cristão da Cidade da Destruição até a Cidade Celestial. Uma alegoria do século XVII sobre as lutas, as quedas e as companhias do caminho da fé.', 'devocional'),
  ('O Significado do Casamento', 'Timothy Keller', 'iniciante', 'Com a participação de Kathy Keller, o livro parte de Efésios 5 para falar de compromisso, amizade e serviço no casamento. Serve também para solteiros.', 'familia-e-casamento'),
  ('O Refúgio Secreto', 'Corrie ten Boom', 'iniciante', 'A história da família holandesa que escondeu judeus durante a ocupação nazista, da prisão que se seguiu e do perdão que Corrie aprendeu a oferecer depois da guerra.', 'biografias'),
  ('Não Desperdice Sua Vida', 'John Piper', 'iniciante', 'Um apelo para viver por algo maior que conforto e segurança. Piper convida o leitor a fazer da glória de Deus a paixão que orienta trabalho, dinheiro e escolhas.', 'juventude'),
  ('A Santidade de Deus', 'R. C. Sproul', 'intermediario', 'O que a Bíblia quer dizer quando chama Deus de santo? Sproul percorre passagens como a visão de Isaías para mostrar por que esse atributo muda nossa visão da graça.', 'doutrina-basica'),
  ('O Deus Pródigo', 'Timothy Keller', 'iniciante', 'Uma leitura da parábola dos dois filhos, em Lucas 15. Keller mostra que é possível estar longe do Pai tanto pela rebeldia quanto pelo bom comportamento.', 'para-recem-convertidos'),
  ('Em Defesa de Cristo', 'Lee Strobel', 'iniciante', 'Jornalista e ex-cético, Strobel entrevista estudiosos sobre as evidências históricas a respeito de Jesus, dos evangelhos e da ressurreição.', 'apologetica'),
  ('Tudo para Ele', 'Oswald Chambers', 'intermediario', 'Leituras curtas para cada dia do ano, reunidas a partir das palestras de Chambers. Textos densos, que pedem tempo e voltam sempre à entrega total a Cristo.', 'devocional'),
  ('Pastoreando o Coração da Criança', 'Tedd Tripp', 'intermediario', 'Um livro para pais que desejam ir além de corrigir comportamentos, conversando com os filhos sobre o que move o coração e apontando para o evangelho.', 'familia-e-casamento'),
  ('Confissões', 'Agostinho de Hipona', 'intermediario', 'Em forma de oração, Agostinho conta sua juventude inquieta, a busca por respostas e a conversão. Um dos textos mais influentes da história cristã.', 'biografias'),
  ('A Cruz de Cristo', 'John Stott', 'intermediario', 'Por que Jesus morreu e o que a sua morte realizou? Stott examina o significado bíblico da cruz e o que ela exige de quem vive debaixo dela.', 'doutrina-basica'),
  ('A Fé na Era do Ceticismo', 'Timothy Keller', 'intermediario', 'Keller responde às dúvidas mais comuns que ouviu em Nova York, como o sofrimento e a exclusividade do cristianismo, e depois apresenta razões para crer.', 'apologetica'),
  ('Celebração da Disciplina', 'Richard J. Foster', 'intermediario', 'Um guia sobre práticas como meditação, oração, jejum, estudo e simplicidade, tratadas como caminho de liberdade e não como lista de obrigações.', 'devocional')
) as v (title, author, level, synopsis, slug)
join public.categories c on c.slug = v.slug
on conflict do nothing;
