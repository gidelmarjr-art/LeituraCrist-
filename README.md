# Leitura em Cristo

Uma biblioteca de livros cristãos feita de indicações. Pessoas da igreja indicam os livros que as ajudaram, e quem está começando na fé, ou quer crescer nela, encontra por onde continuar a leitura.

**A ideia principal:** que a leitura de uma pessoa vire o começo de outra.

## O que o site faz

- **Recebe indicações** por um formulário aberto, sem login. Ele pede os dados do livro, não os da pessoa.
- **Evita repetições:** o mesmo título do mesmo autor não entra duas vezes, mesmo escrito com outros acentos, maiúsculas ou pontuação.
- **Organiza por tema**, com busca por título ou autor, capa e sinopse completa.
- **Apresenta o projeto** em uma página animada, feita com os livros cadastrados.

O site não vende nem hospeda livros.

## Páginas

| Endereço | O que é |
| --- | --- |
| `/` | Formulário para indicar um livro (link principal) |
| `/livros` | Lista do que já foi cadastrado, com busca e filtro |
| `/landing` | Apresentação animada do projeto |
| `/biblioteca` | Capas com busca, temas e ordem |
| `/biblioteca/:id` | Um livro, com a sinopse completa |
| `/sobre` | A ideia do projeto e quem fez |

**Fase atual:** o endereço principal é só o cadastro. `/landing`, `/biblioteca` e `/sobre` têm links entre si, mas nada no formulário ou em `/livros` leva até elas. O site também pede aos buscadores para não aparecer.

## Tecnologias

React 18, React Router 7 e Vite 7 no site; Supabase para o banco de dados e as capas; Vercel para publicar. Os estilos são CSS puro e as animações são próprias, sem biblioteca. Quem desativa animações no aparelho vê tudo parado.

## Rodar no computador

Precisa do Node.js 20.19 ou mais novo (na linha 22, a partir da 22.12).

```
npm install
npm run dev
```

Sem configurar o Supabase, o site abre em **modo demonstração**: os cadastros ficam só no navegador.

## Conectar ao Supabase

1. Crie um projeto em supabase.com.
2. No **SQL Editor**, execute os arquivos de `supabase/migrations/` em ordem de nome.
3. Copie `.env.example` para `.env.local` e preencha:

| Variável | Valor |
| --- | --- |
| `VITE_SUPABASE_URL` | Endereço do projeto |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave **pública**, começa com `sb_publishable_` |
| `VITE_CATALOGO` | `false` na fase atual |

Nunca use a chave `sb_secret_`: tudo que começa com `VITE_` fica visível no site. Se ela for colocada por engano, o build para e avisa.

## Publicar na Vercel

Importe o repositório e cadastre as mesmas variáveis **antes** do build. Sem as do Supabase, o site publicado mostra "Formulário indisponível" e diz qual variável falta.

## Cuidar dos livros

Os livros aparecem no Supabase, em **Table Editor > books**. É lá que se corrige ou apaga um cadastro.

- **Categoria "Outra":** o que a pessoa escreveu fica em `custom_category`, e `category_id` fica vazio. Para adotar a categoria, crie-a em `categories` e aponte o livro para ela.
- **Favoritos da casa:** escolha os livros pelo título em `houseFavorites`, em `src/lib/site.js`. Aparecem até 10; com a lista vazia, o site escolhe 10 de temas variados.
- **Autor e portfólio** da página Sobre: `author`, no mesmo arquivo.

### Quem pode cadastrar

Qualquer pessoa com o endereço do site, que não tem senha. Visitantes só enviam livros novos: não editam nem apagam nada. Para fechar os envios, execute no SQL Editor:

```sql
drop policy "Livros: formulário cadastra sem login" on public.books;
drop policy "Capas: formulário envia sem login" on storage.objects;
```

## Onde fica cada coisa

```
src/
  pages/landing/   apresentação, topo, menus, rodapé e animações
  pages/library/   Biblioteca e página de cada livro
  pages/about/     página Sobre
  pages/           formulário, lista de cadastrados e telas do acervo com login
  components/      estante, capas, grade e layout
  lib/site.js      fase do site, favoritos e autor
  lib/api.js       escolhe entre o Supabase e o modo demonstração
  lib/books.js     busca, repetidos e cores por categoria
supabase/          tabelas, regras de acesso e livros de exemplo (seed.sql)
```

## Acervo com login

O código também tem uma versão com login, em que cada pessoa edita os livros que cadastrou. Ela está desligada e liga com `VITE_CATALOGO=true`. Nesse modo, `/landing`, `/biblioteca` e `/sobre` ainda não estão ligadas.

Quando o site for aberto ao público, remova a linha `robots` do `index.html`.

## Quem fez

Criado e desenvolvido por **Gidelmar Júnior**: [gidelmarjr.dev](https://www.gidelmarjr.dev/)
