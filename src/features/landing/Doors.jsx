import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { libraryPath } from '../../config/site'
import Face from '../site/Face'
import { isStill, mix, phase, useFrame } from '../site/motion'
import { RevealTitle } from '../site/Reveal'

const COLUMNS = 3
const ROWS = 6

// Entrada da Biblioteca: duas paredes de livros se abrem como portas conforme a
// seção entra na tela. A rolagem não fica presa.
export default function Doors({ books, themes }) {
  const section = useRef(null)
  const left = useRef(null)
  const right = useRef(null)
  const text = useRef(null)

  useFrame(section, () => {
    const box = section.current.getBoundingClientRect()
    const view = window.innerHeight
    // 0 quando a seção aponta embaixo, 1 quando ocupa a tela.
    const p = isStill() ? 1 : 1 - (box.top - view * 0.08) / (view * 0.92)
    const open = phase(p, 0.4, 0.98)
    const angle = open * (box.width < 760 ? 80 : 66)
    left.current.style.transform = `rotateY(${angle.toFixed(2)}deg)`
    right.current.style.transform = `rotateY(${(-angle).toFixed(2)}deg)`
    // As colunas sobem e descem em ritmos diferentes.
    section.current.style.setProperty('--slide', isStill() ? 0 : (p - 1).toFixed(4))
    const near = phase(p, 0.5, 0.95)
    text.current.style.transform = `scale(${mix(0.8, 1, near).toFixed(4)})`
    text.current.style.opacity = near.toFixed(3)
  })

  const wall = (offset) =>
    Array.from({ length: COLUMNS }, (_, c) => (
      <div key={c} className="door-column" style={{ '--pace': c % 2 ? -1 : 1 }}>
        {Array.from({ length: ROWS }, (_, r) => <Face key={r} book={books[(offset + c * ROWS + r) % books.length]} />)}
      </div>
    ))

  return (
    <section className="doors" id="biblioteca" ref={section}>
      <div className="doors-text" ref={text}>
        <RevealTitle text="Entre na Biblioteca" />
        <p>
          {books.length === 1 ? '1 livro' : `${books.length} livros`} em {themes.length === 1 ? '1 tema' : `${themes.length} temas`}.
          Busque pelo título ou autor e leia a sinopse completa.
        </p>
        <Link className="cta cta-light" to={libraryPath}>Entrar na Biblioteca<Arrow /></Link>
      </div>
      <div className="door door-left" ref={left} aria-hidden="true">{wall(0)}</div>
      <div className="door door-right" ref={right} aria-hidden="true">{wall(COLUMNS * ROWS)}</div>
    </section>
  )
}
