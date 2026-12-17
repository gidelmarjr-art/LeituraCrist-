// Fase atual: o site é o formulário e a lista de livros cadastrados.
// VITE_CATALOGO=true liga o acervo público completo, com login.
export const fullSite = import.meta.env.VITE_CATALOGO === 'true'
// Títulos que aparecem em "Favoritos da casa", na landing, nesta ordem.
// Use o título como está cadastrado. Lista vazia mostra todos os livros.
export const houseFavorites = []

export const libraryPath = '/biblioteca'
export const catalogPath = fullSite ? '/' : '/livros'
