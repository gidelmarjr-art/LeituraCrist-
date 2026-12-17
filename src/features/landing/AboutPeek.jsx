import '@fontsource-variable/schibsted-grotesk/wght-italic.css'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { FACTS } from '../about/facts'
import Face from '../site/Face'
import Reveal from '../site/Reveal'

// Um quadro por fato: cor do fundo e, para cada livro, posição (%), largura (%) e inclinação.
const TILES = [
  [0, '#d8f26b', [[27, 30, 44, -13], [74, 34, 44, 12], [50, 20, 50, -2]]],
  [1, '#17553c', [[50, 16, 62, 7]]],
  [3, '#b9d3c1', [[33, 14, 50, -8], [70, 38, 50, 9]]],
  [4, '#0e2a1f', [[24, 46, 46, -20], [76, 46, 46, 20], [50, 26, 48, 0]]],
]

// Começo da página Sobre em um cartão que some aos poucos e leva até ela.
export default function AboutPeek({ books }) {
  let next = 0
  return (
    <section className="peek" id="sobre">
      <div className="wrap">
        <div className="peek-in">
          <div className="peek-card">
            <div className="peek-head">
              <Reveal as="h2" className="rise">Sobre <br />o <em>projeto</em></Reveal>
              <Reveal as="p" className="rise" delay={0.1}>O Leitura em Cristo junta, em um só lugar, os livros que já <em>ajudaram</em> pessoas da igreja.</Reveal>
            </div>
            <ul>
              {TILES.map(([fact, tile, spots], i) => (
                <Reveal as="li" key={fact} className="rise" delay={i * 0.08}>
                  <span className="peek-art" style={{ '--tile': tile }} aria-hidden="true">
                    {books.length > 0 && spots.map(([x, y, w, turn], j) => (
                      <span key={j} className="peek-book" style={{ '--x': `${x}%`, '--y': `${y}%`, '--w': `${w}%`, '--turn': `${turn}deg`, '--i': j }}><Face book={books[next++ % books.length]} /></span>
                    ))}
                  </span>
                  <h3>{FACTS[fact][0]}</h3>
                  <p>{FACTS[fact][1]}</p>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="peek-veil" aria-hidden="true"><span /><span /><span /></div>
          <div className="peek-go"><Link className="cta" to="/sobre">Conhecer o projeto<Arrow /></Link></div>
        </div>
      </div>
    </section>
  )
}
