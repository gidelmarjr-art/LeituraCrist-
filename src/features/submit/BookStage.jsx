import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { fullSite } from '../../config/site'
import Cover from '../../components/Cover'
import ThemeToggle from '../../components/ThemeToggle'

// Painel verde com o molde selo, título, texto e o livro em 3D.
export default function BookStage({ title, text, book, category, spin = false }) {
  const stage = useRef(null)

  // O livro inclina conforme a distância do mouse ao centro do painel.
  function tilt(event) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = stage.current.getBoundingClientRect()
    stage.current.style.setProperty('--ry', `${(event.clientX - box.left - box.width / 2) / 14}deg`)
    stage.current.style.setProperty('--rx', `${(box.top + box.height / 2 - event.clientY) / 25}deg`)
  }
  function rest() {
    stage.current.style.setProperty('--ry', '0deg')
    stage.current.style.setProperty('--rx', '0deg')
  }

  return (
    <section className="stage" ref={stage} onMouseMove={tilt} onMouseLeave={rest}>
      <div className="stage-text">
        <div className="stage-top a-up">
          <p className="seal">Leitura em Cristo</p>
          <div className="stage-tools">
            {!fullSite && <Link to="/livros">Ver livros cadastrados</Link>}
            <ThemeToggle className="theme-toggle-light" />
          </div>
        </div>
        <TextReveal text={title} />
        <p className="stage-lead a-up" style={{ '--d': '0.45s' }}>{text}</p>
      </div>
      <div className="stage-book a-up" style={{ '--d': '0.6s' }}>
        <div className="book-float">
          <div className={`book-3d ${spin ? 'book-spin' : ''}`}>
            <span className="book-back" />
            <span className="book-pages" />
            <Cover book={book} category={category} />
          </div>
        </div>
      </div>
    </section>
  )
}

// Cada letra sai do desfoque 20 ms depois da anterior. As palavras não quebram
// no meio, e o aria-label mantém o título inteiro para leitores de tela.
function TextReveal({ text }) {
  let i = 0
  return (
    <h1 key={text} aria-label={text}>
      {text.split(' ').map((word, w) => (
        <span key={w} aria-hidden="true">
          <span className="word">
            {[...word].map((letter, l) => (
              <span key={l} className="letter" style={{ '--d': `${(0.1 + i++ * 0.02).toFixed(2)}s` }}>{letter}</span>
            ))}
          </span>{' '}
        </span>
      ))}
    </h1>
  )
}
