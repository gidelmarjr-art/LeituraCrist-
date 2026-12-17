import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { libraryPath } from '../../lib/site'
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
                to={`${libraryPath}?categoria=${theme.slug}`}
                className={active >= 0 && active !== i ? 'dim' : ''} onPointerEnter={() => enter(i)}
              >
                <span>{theme.name}</span>
                <span className="theme-mini" aria-hidden="true"><Face book={theme.books[0]} /></span>
                <small>{theme.books.length === 1 ? '1 livro' : `${theme.books.length} livros`}</small>
              </Link>
            </Reveal>
          ))}
        </ul>
        <Link className="cta cta-light theme-all" to={libraryPath}>Ver a biblioteca completa<Arrow /></Link>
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
  ['Para quem procura um livro', [
    ['O que é o Leitura em Cristo?', 'Uma estante de livros cristãos montada por pessoas da igreja. Cada livro está aqui porque alguém o indicou, para ajudar quem está começando na fé ou procura a próxima leitura.'],
    ['Não sei por onde começar. O que eu faço?', 'Veja os Favoritos da casa ou escolha um dos temas desta página. Ao abrir um livro, você lê do que ele trata antes de decidir.'],
    ['Posso ler os livros por aqui?', 'Não. O site só indica o que ler e não guarda os livros. Alguns trazem um link para você saber mais.'],
    ['Como encontro um livro específico?', 'Na Biblioteca, busque pelo título ou pelo autor, com ou sem acento. Também dá para filtrar por tema.'],
    ['Preciso pagar ou criar conta?', 'Não. Quem tem o link consulta os livros e indica um novo, sem conta, senha ou pagamento.'],
  ]],
  ['Para quem quer indicar', [
    ['O que preciso para indicar um livro?', 'O título, o autor e a categoria. A sinopse, a capa e um link são opcionais, mas ajudam quem está escolhendo.'],
    ['Meu nome aparece na indicação?', 'Não. O formulário não pede nome, e-mail nem telefone.'],
    ['E se o livro já estiver na estante?', 'O formulário avisa na hora e mostra o livro que já existe. O mesmo título com o mesmo autor não entra duas vezes.'],
    ['Não achei a categoria certa. E agora?', 'Escolha “Outra” no formulário e escreva a categoria que combina com o livro.'],
    ['Não tenho a imagem da capa. Posso indicar assim mesmo?', 'Pode. Sem imagem, o site desenha uma capa com o título e o autor. Se tiver a imagem, envie em JPG, PNG ou WebP de até 3 MB.'],
  ]],
]

export function Questions() {
  return (
    <section className="faq" id="perguntas">
      <div className="wrap">
        <div className="faq-head">
          <RevealTitle text="Ficou com dúvida?" />
          <Reveal as="p" className="rise" delay={0.12}>Como encontrar um livro e como indicar o seu.</Reveal>
        </div>
        <div className="faq-columns">
          {QUESTIONS.map(([group, items], column) => (
            <div key={group}>
              <Reveal as="h3" className="rise" delay={column * 0.08}>{group}</Reveal>
              {items.map(([question, answer], i) => (
                <Reveal key={question} className="rise blur" delay={column * 0.08 + i * 0.07}>
                  <details name={`perguntas-${column}`}>
                    <summary>{question}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.500 5 5 5-5" /></svg></summary>
                    <p>{answer}</p>
                  </details>
                </Reveal>
              ))}
            </div>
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
