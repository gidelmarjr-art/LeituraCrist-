import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { catalogPath } from '../../lib/site'
import Face from './Face'
import { isStill, useFrame } from './motion'
import Reveal, { RevealTitle } from './Reveal'

// Temas em letras enormes: passar o mouse faz três capas seguirem o cursor.
export function Themes({ themes }) {
  const section = useRef(null)
  const fan = useRef(null)
  const pointer = useRef({ x: 0, y: 0, cx: 0, cy: 0, lean: 0 })
  const [active, setActive] = useState(-1)
  const [shown, setShown] = useState(0)

  useFrame(section, (dt) => {
    const p = pointer.current
    const follow = isStill() ? 1 : 1 - Math.exp(-dt * 9)
    const step = (p.x - p.cx) * follow
    p.cx += step
    p.cy += (p.y - p.cy) * follow
    p.lean += (Math.max(-16, Math.min(16, step * 0.9)) - p.lean) * follow
    fan.current.style.transform = `translate(${p.cx.toFixed(1)}px, ${p.cy.toFixed(1)}px) rotate(${p.lean.toFixed(2)}deg)`
  })

  function enter(i) {
    setActive(i)
    setShown(i)
  }
  return (
    <section
      className="theme-list" id="temas" ref={section} onPointerLeave={() => setActive(-1)}
      onPointerMove={(event) => {
        const box = section.current.getBoundingClientRect()
        // O leque fica à direita para não cobrir o nome do tema.
        pointer.current.x = Math.max(event.clientX - box.left + 190, box.width * 0.64)
        pointer.current.y = event.clientY - box.top
      }}
    >
      <div className="wrap">
        <RevealTitle text="Escolha pelo que você procura" />
        <ul>
          {themes.map((theme, i) => (
            <Reveal as="li" key={theme.slug} className="rise" delay={(i % 4) * 0.06}>
              <Link
                to={theme.id ? `${catalogPath}?categoria=${theme.slug}` : catalogPath}
                className={active >= 0 && active !== i ? 'dim' : ''} onPointerEnter={() => enter(i)}
              >
                <span>{theme.name}</span>
                <span className="theme-mini" aria-hidden="true"><Face book={theme.books[0]} /></span>
                <small>{theme.books.length === 1 ? '1 livro' : `${theme.books.length} livros`}</small>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
      <div className={`theme-fan ${active >= 0 ? 'on' : ''}`} ref={fan} aria-hidden="true">
        {themes[shown]?.books.slice(0, 3).map((book, i, all) => (
          <span key={`${shown}-${book.id}`} style={{ '--i': i - (all.length - 1) / 2 }}><Face book={book} /></span>
        ))}
      </div>
    </section>
  )
}

const QUESTIONS = [
  ['Preciso criar conta?', 'Não. Quem tem o link consulta os livros e indica um novo, sem senha.'],
  ['O que preciso para indicar um livro?', 'O título, o autor e a categoria. Sinopse, capa e link são opcionais.'],
  ['E se o livro já estiver na estante?', 'O formulário avisa na hora e mostra o livro que já existe, para ninguém cadastrar duas vezes.'],
  ['Posso ler os livros por aqui?', 'Não, o site só indica o que ler. Alguns livros trazem um link para você saber mais.'],
  ['O tema do livro não está na lista. E agora?', 'Escolha “Outra” no formulário e escreva a categoria que combina com ele.'],
]

export function Questions() {
  return (
    <section className="faq" id="perguntas">
      <div className="wrap faq-grid">
        <RevealTitle text="Ficou com dúvida?" />
        <div>
          {QUESTIONS.map(([question, answer], i) => (
            <Reveal key={question} className="rise" delay={i * 0.07}>
              <details name="perguntas">
                <summary>{question}<i aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

// Queda: onde cada livro para, em % da largura, altura do monte e inclinação.
const HEAP = [
  [4, 0, -14], [17, -6, 9], [30, 2, -5], [44, -4, 12], [58, 3, -10], [71, -5, 6], [84, 1, -8], [96, -3, 13],
  [11, 34, 22], [25, 38, -19], [76, 36, 20], [90, 35, -24],
]

export function Closing({ books }) {
  return (
    <section className="closing">
      <div className="wrap">
        <RevealTitle text="Qual livro marcou você?" />
        <Reveal as="p" className="rise" delay={0.15}>Sua indicação pode ser o começo de alguém.</Reveal>
        <Reveal className="rise" delay={0.25}><Link className="cta cta-light" to="/">Indicar um livro<Arrow /></Link></Reveal>
      </div>
      {books.length > 0 && (
        <Reveal className="heap" aria-hidden="true">
          {HEAP.map(([x, y, turn], i) => (
            <span key={i} style={{ '--x': `${x}%`, '--y': `${y}%`, '--turn': `${turn}deg`, '--i': (i * 5) % HEAP.length }}><Face book={books[i % books.length]} /></span>
          ))}
        </Reveal>
      )}
    </section>
  )
}
