// Fase atual: o site é o formulário e a lista de livros cadastrados.
// VITE_CATALOGO=true liga o acervo público completo, com login.
export const fullSite = import.meta.env.VITE_CATALOGO === 'true'
export const catalogPath = fullSite ? '/' : '/livros'
