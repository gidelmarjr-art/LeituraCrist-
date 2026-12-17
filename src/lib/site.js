// Fase atual: o site é o formulário e a lista de livros cadastrados.
// VITE_CATALOGO=true liga o acervo público completo, com login.
export const fullSite = import.meta.env.VITE_CATALOGO === 'true'
// Títulos que aparecem em "Favoritos da casa", na landing, nesta ordem.
// Use o título como está cadastrado. Aparecem até 10; com a lista vazia, o site
// escolhe 10 livros de temas variados.
export const houseFavorites = []

// Quem fez o site, na página "Sobre". O botão do portfólio só aparece
// quando o endereço completo (com https://) estiver preenchido.
export const author = { name: 'Gidelmar Júnior', portfolio: 'https://www.gidelmarjr.dev/' }

export const libraryPath = '/biblioteca'
export const catalogPath = fullSite ? '/' : '/livros'
