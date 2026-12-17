// Fase atual: apresentação em "/", formulário de indicação sem login em "/indicar".
// VITE_CATALOGO=true liga o acervo antigo, com login.
export const fullSite = import.meta.env.VITE_CATALOGO === 'true'
// Títulos que aparecem em "Favoritos da casa", na landing, nesta ordem.
// Use o título como está cadastrado. O primeiro abre no centro. Aparecem até 10;
// se a lista tiver menos, o site completa com os livros mais recentes.
export const houseFavorites = [
  'O Peregrino',
  'Cartas de um Diabo a seu Aprendiz',
  'Como Ser Cristão',
]

// Quem fez o site, na página "Sobre". O botão do portfólio só aparece
// quando o endereço completo (com https://) estiver preenchido.
export const author = { name: 'Gidelmar Júnior', portfolio: 'https://www.gidelmarjr.dev/' }

// Endereços principais. Mude aqui e todos os links do site acompanham.
export const libraryPath = '/biblioteca'
export const submitPath = fullSite ? '/novo' : '/indicar'
export const catalogPath = fullSite ? '/' : libraryPath
export const bookPath = (id) => (fullSite ? `/livro/${id}` : `${libraryPath}/${id}`)
