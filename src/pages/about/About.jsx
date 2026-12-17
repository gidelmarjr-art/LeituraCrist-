import './about.css'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { author, libraryPath } from '../../lib/site'
import { usePageTitle } from '../../lib/usePageTitle'
import { useCollection } from '../landing/collection'
import Face from '../landing/Face'
import { isStill, phase, useFrame } from '../landing/motion'
import NavSpy from '../landing/NavSpy'
import Reveal, { RevealTitle } from '../landing/Reveal'
import Shell from '../landing/Shell'

const LINKS = [['/landing', 'Início'], [libraryPath, 'Biblioteca'], ['/sobre', 'Sobre']]

const INTRO = 'Quem começa na fé nem sempre sabe qual livro abrir primeiro. O Leitura em Cristo junta, em um só lugar, os livros que já ajudaram pessoas da igreja.'

const FACTS = [
  ['Feito de indicações', 'Cada livro está na Biblioteca porque alguém da igreja o indicou. Não há anúncio nem lista pronta.'],
  ['Aberto a quem tem o link', 'Dá para consultar e indicar livros sem criar conta, sem senha e sem pagar.'],
  ['Ninguém precisa se identificar', 'O formulário pede os dados do livro. Não pede nome, e\u2011mail nem telefone de quem indica.'],
  ['Cada livro entra uma vez só', 'Se o título já existir com o mesmo autor, o formulário avisa e mostra o livro que está na Biblioteca.'],
  ['Um guia, não uma livraria', 'O site mostra do que o livro trata e, quando há, um link para saber mais. Ele não vende nem guarda os livros.'],
]

export default function About() {
  usePageTitle('Sobre')
  const { books, themes } = useCollection()
  return (
    <Shell middle={<NavSpy links={LINKS} />}>
      <div className="wrap about-top">
        <h1 className="line"><span>Sobre o projeto</span></h1>
        <p className="about-intro" aria-label={INTRO}>
          {INTRO.split(' ').map((word, i) => <span key={i} aria-hidden="true" style={{ '--i': i }}>{word} </span>)}
        </p>
      </div>
      {books.length > 0 && <Strip books={books} />}

      <section className="about-facts">
        <div className="wrap">
          <div className="about-facts-head">
            <RevealTitle text="Como ele funciona" />
            {books.length > 0 && (
              <Reveal as="p" className="rise" delay={0.1}>
                Hoje são <b>{books.length === 1 ? '1 livro' : `${books.length} livros`}</b> em <b>{themes.length === 1 ? '1 tema' : `${themes.length} temas`}</b>, e a lista cresce a cada indicação.
              </Reveal>
            )}
          </div>
          <dl>
            {FACTS.map(([title, text]) => (
              <Reveal key={title} className="rise"><dt>{title}</dt><dd>{text}</dd></Reveal>
            ))}
          </dl>
        </div>
      </section>

      <section className="about-story">
        <div className="wrap">
          <div className="about-part">
            <RevealTitle text="A ideia principal" />
            <Reveal className="rise about-text" delay={0.1}>
              <p className="about-lead">Que a leitura de uma pessoa vire o começo de outra.</p>
              <p>Um bom livro costuma chegar pela indicação de alguém. Aqui, essa indicação fica guardada para ajudar também quem ainda não conhece ninguém para perguntar.</p>
              <p>Os livros são separados por tema e trazem sinopse, para cada pessoa escolher com calma.</p>
            </Reveal>
          </div>
          <div className="about-part">
            <RevealTitle text="Quem fez" />
            <Reveal className="rise about-text" delay={0.1}>
              <p className="about-lead">Sou {author.name}, um jovem cristão com o desejo de aproximar pessoas de Cristo através dos livros.</p>
              <p>Foi dessa vontade que nasceu o Leitura em Cristo. Eu criei e desenvolvi o site para que um bom livro chegue a quem está começando na fé e também a quem quer crescer nela.</p>
              {author.portfolio && (
                <a className="cta" href={author.portfolio} target="_blank" rel="noopener noreferrer">
                  Ver meu portfólio<Arrow /><span className="sr-only"> (abre em nova aba)</span>
                </a>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="about-end">
        <div className="wrap">
          <RevealTitle text="Faça parte" />
          <Reveal as="p" className="rise" delay={0.1}>Encontre sua próxima leitura ou indique um livro que ajudou você.</Reveal>
          <Reveal className="rise actions" delay={0.2}>
            <Link className="cta" to={libraryPath}>Entrar na Biblioteca<Arrow /></Link>
            <Link className="cta cta-quiet" to="/">Indicar um livro</Link>
          </Reveal>
        </div>
        {books.length > 0 && <Fan books={books} />}
      </section>
    </Shell>
  )
}

// Fileira de capas que anda de lado junto com a rolagem.
function Strip({ books }) {
  const box = useRef(null)
  const row = useRef(null)
  useFrame(box, () => {
    if (isStill()) return
    const { top } = box.current.getBoundingClientRect()
    row.current.style.transform = `translateX(${((top - window.innerHeight) * 0.28).toFixed(1)}px)`
  })
  return (
    <div className="about-strip" ref={box} aria-hidden="true">
      <div ref={row}>{Array.from({ length: 16 }, (_, i) => <span key={i}><Face book={books[i % books.length]} /></span>)}</div>
    </div>
  )
}

const SIDE = 4 // livros de cada lado do leque

// Leque que sai de trás do rodapé e se abre com a rolagem. O livro do centro é
// o que falta: em branco, leva ao formulário.
function Fan({ books }) {
  const box = useRef(null)
  const cards = useRef([])
  useFrame(box, () => {
    const still = isStill()
    const { top, height, width } = box.current.getBoundingClientRect()
    const p = still ? 1 : (window.innerHeight - top) / height
    const open = phase(p, 0.15, 1)
    const step = width < 760 ? 10 : 12.5
    const time = performance.now() / 1000
    cards.current.forEach((card, i) => {
      const side = i - SIDE
      // O do centro sobe por último e para um pouco acima dos outros.
      const up = side ? phase(p, 0, 0.7) : phase(p, 0.45, 1)
      const sway = still ? 0 : Math.sin(time * 0.9 + i * 0.8) * 0.7 * open
      const lift = side ? 0 : -9 * up
      card.style.transform = `rotate(${(side * step * open + sway).toFixed(3)}deg) translateY(${((1 - up) * 115 + lift).toFixed(2)}%)`
    })
  })
  return (
    <div className="fan" ref={box}>
      {Array.from({ length: SIDE * 2 + 1 }, (_, i) => {
        const side = i - SIDE
        return (
          <div key={i} className="fan-card" ref={(el) => { cards.current[i] = el }} style={{ zIndex: SIDE + 1 - Math.abs(side) }} aria-hidden={side ? 'true' : undefined}>
            {side
              ? <Face book={books[(i + 3) % books.length]} />
              : <Link className="fan-yours" to="/"><span>Seu livro aqui</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg></Link>}
          </div>
        )
      })}
    </div>
  )
}
