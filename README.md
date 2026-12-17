<h1 align="center">Leitura em Cristo</h1>

<p align="center">
  Uma biblioteca de livros cristãos feita de indicações.<br>
  <b>Que a leitura de uma pessoa vire o começo de outra.</b>
</p>

<img src="docs/imagens/abertura.jpg" alt="Abertura do site, com capas de livros girando em volta da frase Comece no começo" width="100%">

## A ideia

Quem começa na fé nem sempre sabe qual livro abrir primeiro. O Leitura em Cristo junta, em um só lugar, os livros que já ajudaram pessoas da igreja, separados por tema e com sinopse.

## Favoritos da casa

Dez livros em um arco que gira com o arraste ou com as setas. O do centro se vira da lombada para a capa.

<img src="docs/imagens/favoritos.jpg" alt="Favoritos da casa: livros de lado em arco, com a capa do livro central virada para a frente" width="100%">

## A Biblioteca

Paredes de livros se abrem como portas conforme a página desce.

<img src="docs/imagens/entrada-biblioteca.jpg" alt="Entrada da Biblioteca entre duas paredes de livros abertas como portas" width="100%">

Lá dentro, dá para buscar por título ou autor, filtrar por tema e ler a sinopse completa.

<table>
  <tr>
    <td width="50%"><img src="docs/imagens/biblioteca.jpg" alt="Biblioteca com a lista de temas e as capas dos livros"></td>
    <td width="50%"><img src="docs/imagens/livro.jpg" alt="Página de um livro com a capa e a sinopse completa"></td>
  </tr>
</table>

## Como um livro chega até você

Alguém indica, o livro vai para a estante e encontra o próximo leitor. Para indicar, basta preencher os dados do livro: não é preciso ter conta nem se identificar.

<table>
  <tr>
    <td width="50%"><img src="docs/imagens/como-funciona.jpg" alt="Livros indicados enfileirados em uma estante"></td>
    <td width="50%"><img src="docs/imagens/formulario.jpg" alt="Formulário com a pergunta Qual livro você indica?"></td>
  </tr>
</table>

## Sobre o projeto

<table>
  <tr>
    <td width="50%"><img src="docs/imagens/sobre.jpg" alt="Página Sobre o projeto, com a apresentação e uma fileira de capas"></td>
    <td width="50%"><img src="docs/imagens/faca-parte.jpg" alt="Convite Faça parte, com um leque de livros e um livro em branco escrito Seu livro aqui"></td>
  </tr>
</table>

## No celular

<table>
  <tr>
    <td width="25%"><img src="docs/imagens/celular-abertura.jpg" alt="Abertura do site no celular"></td>
    <td width="25%"><img src="docs/imagens/celular-menu.jpg" alt="Menu em tela cheia no celular"></td>
    <td width="25%"><img src="docs/imagens/celular-biblioteca.jpg" alt="Biblioteca no celular"></td>
    <td width="25%"><img src="docs/imagens/celular-faca-parte.jpg" alt="Convite Faça parte no celular"></td>
  </tr>
</table>

## Como o código está organizado

Cada área do site tem a sua pasta em `features`, com as telas, os estilos e as partes que só ela usa. O que é comum a mais de uma área fica fora dela.

```
src/
├── main.jsx            liga o app
├── app/                rotas, endereços antigos e contagem de visitas
├── config/             ajustes do site: favoritos da casa, autor, fase atual
├── data/               acesso ao Supabase, modo demonstração e estado compartilhado
├── hooks/              hooks reutilizáveis
├── lib/                regras puras: livros, busca, tema claro e escuro
├── components/         peças usadas em várias áreas: capa, seta, botão de tema
├── layouts/            moldura do acervo com login
├── styles/             estilo global
└── features/
    ├── site/           base do site público: topo, menu, rodapé e animações
    ├── landing/        apresentação: órbita, favoritos, portas, como funciona
    ├── library/        Biblioteca e página de cada livro
    ├── about/          página Sobre
    ├── submit/         formulário de indicação (/indicar)
    ├── books/          acervo com login, guardado para uma fase futura
    ├── panel/          painel com estatísticas e aprovação das indicações
    └── auth/           entrada com conta

supabase/migrations/    banco de dados, regras de acesso e histórico de mudanças
public/capas/           capas dos livros
docs/imagens/           imagens deste README
```

## Quem fez

Criado e desenvolvido por **Gidelmar Júnior**, um jovem cristão com o desejo de aproximar pessoas de Cristo através dos livros.

**[Conheça meu portfólio](https://www.gidelmarjr.dev/)**

<sub>Feito com React, Vite e Supabase. Este repositório é só uma apresentação do projeto: o código não está disponível para uso, cópia ou distribuição. As capas pertencem aos seus autores e editoras.</sub>
