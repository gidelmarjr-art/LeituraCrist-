// Dados do modo demonstração. As categorias repetem as da migração do Supabase.
export const mockCategories = [
  ['Para recém-convertidos', 'para-recem-convertidos'],
  ['Doutrina básica', 'doutrina-basica'],
  ['Devocional', 'devocional'],
  ['Apologética', 'apologetica'],
  ['Família e casamento', 'familia-e-casamento'],
  ['Juventude', 'juventude'],
  ['Biografias', 'biografias'],
].map(([name, slug]) => ({ id: slug, name, slug }))

const rows = [
  ['Cristianismo Básico', 'John Stott', 'para-recem-convertidos', 'iniciante', 'Quem é Jesus, por que precisamos dele e o que significa responder ao seu chamado. Um ponto de partida direto para quem acabou de crer ou ainda está investigando a fé.'],
  ['O Conhecimento de Deus', 'J. I. Packer', 'doutrina-basica', 'intermediario', 'Packer mostra a diferença entre saber coisas sobre Deus e conhecê-lo de fato. Cada capítulo apresenta um aspecto do caráter de Deus e suas consequências para a vida diária.'],
  ['Cristianismo Puro e Simples', 'C. S. Lewis', 'apologetica', 'iniciante', 'A partir de palestras transmitidas por rádio durante a Segunda Guerra, Lewis explica e defende aquilo que os cristãos de diferentes tradições têm em comum.'],
  ['O Peregrino', 'John Bunyan', 'devocional', 'iniciante', 'A jornada de Cristão da Cidade da Destruição até a Cidade Celestial. Uma alegoria do século XVII sobre as lutas, as quedas e as companhias do caminho da fé.'],
  ['O Significado do Casamento', 'Timothy Keller', 'familia-e-casamento', 'iniciante', 'Com a participação de Kathy Keller, o livro parte de Efésios 5 para falar de compromisso, amizade e serviço no casamento. Serve também para solteiros.'],
  ['O Refúgio Secreto', 'Corrie ten Boom', 'biografias', 'iniciante', 'A história da família holandesa que escondeu judeus durante a ocupação nazista, da prisão que se seguiu e do perdão que Corrie aprendeu a oferecer depois da guerra.'],
  ['Não Desperdice Sua Vida', 'John Piper', 'juventude', 'iniciante', 'Um apelo para viver por algo maior que conforto e segurança. Piper convida o leitor a fazer da glória de Deus a paixão que orienta trabalho, dinheiro e escolhas.'],
  ['A Santidade de Deus', 'R. C. Sproul', 'doutrina-basica', 'intermediario', 'O que a Bíblia quer dizer quando chama Deus de santo? Sproul percorre passagens como a visão de Isaías para mostrar por que esse atributo muda nossa visão da graça.'],
  ['O Deus Pródigo', 'Timothy Keller', 'para-recem-convertidos', 'iniciante', 'Uma leitura da parábola dos dois filhos, em Lucas 15. Keller mostra que é possível estar longe do Pai tanto pela rebeldia quanto pelo bom comportamento.'],
  ['Em Defesa de Cristo', 'Lee Strobel', 'apologetica', 'iniciante', 'Jornalista e ex-cético, Strobel entrevista estudiosos sobre as evidências históricas a respeito de Jesus, dos evangelhos e da ressurreição.'],
  ['Tudo para Ele', 'Oswald Chambers', 'devocional', 'intermediario', 'Leituras curtas para cada dia do ano, reunidas a partir das palestras de Chambers. Textos densos, que pedem tempo e voltam sempre à entrega total a Cristo.'],
  ['Pastoreando o Coração da Criança', 'Tedd Tripp', 'familia-e-casamento', 'intermediario', 'Um livro para pais que desejam ir além de corrigir comportamentos, conversando com os filhos sobre o que move o coração e apontando para o evangelho.'],
  ['Confissões', 'Agostinho de Hipona', 'biografias', 'intermediario', 'Em forma de oração, Agostinho conta sua juventude inquieta, a busca por respostas e a conversão. Um dos textos mais influentes da história cristã.'],
  ['A Cruz de Cristo', 'John Stott', 'doutrina-basica', 'intermediario', 'Por que Jesus morreu e o que a sua morte realizou? Stott examina o significado bíblico da cruz e o que ela exige de quem vive debaixo dela.'],
  ['A Fé na Era do Ceticismo', 'Timothy Keller', 'apologetica', 'intermediario', 'Keller responde às dúvidas mais comuns que ouviu em Nova York, como o sofrimento e a exclusividade do cristianismo, e depois apresenta razões para crer.'],
  ['Celebração da Disciplina', 'Richard J. Foster', 'devocional', 'intermediario', 'Um guia sobre práticas como meditação, oração, jejum, estudo e simplicidade, tratadas como caminho de liberdade e não como lista de obrigações.'],
]

export const mockBooks = rows.map(([title, author, category_id, level, synopsis], i) => {
  const date = new Date(Date.UTC(2026, 10, 30 - i)).toISOString()
  return {
    id: `demo-${i + 1}`, title, author, category_id, level, synopsis,
    cover_url: null, external_url: null, created_by: null, created_at: date, updated_at: date,
  }
})
