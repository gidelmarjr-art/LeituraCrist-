import { useRef, useState } from 'react'
import Face from '../site/Face'
import { mix, phase, pinProgress, scrollToPin, useFrame } from '../site/motion'
import { RevealTitle } from '../site/Reveal'

const STEPS = [
  ['Alguém indica', 'Uma pessoa cristã lê um livro que fez diferença na sua caminhada e quer que outros também o conheçam. Ela abre o formulário e informa o título, o autor e o tema. Se quiser, acrescenta a sinopse e a capa, sem criar conta e sem dizer o nome.'],
  ['Vai para a estante', 'A indicação passa por uma análise rápida e, aprovada, entra na Biblioteca ao lado dos outros livros do mesmo tema. Se aquele título já estiver lá, o formulário avisa, e assim cada livro aparece uma vez só.'],
  ['Chega até você', 'Quem está começando na fé, ou procura a próxima leitura, encontra o livro pelo título, pelo autor ou pelo tema. Lê a sinopse, escolhe com calma, e a leitura de uma pessoa vira o começo de outra.'],
]
const COUNT = 9
const MIDDLE = 4
const WILD = [-17, 11, -6, 15, -3, 8, -13, 5, 19]

// A cena começa com a pilha pronta; a rolagem abre os livros na estante e depois
// deixa um em destaque. Nenhum livro passa pela área do texto.
export default function Journey({ books }) {
  const section = useRef(null)
  const stage = useRef(null)
  const items = useRef([])
  const board = useRef(null)
  const [step, setStep] = useState(0)
  const list = Array.from({ length: COUNT }, (_, i) => books[i % books.length])

  useFrame(section, () => {
    const p = pinProgress(section.current)
    const now = p < 0.2 ? 0 : p < 0.66 ? 1 : 2
    if (now !== step) setStep(now)
    const { offsetWidth: w, offsetHeight: h } = stage.current
    const cover = Math.min(h * 0.45, w * 0.4)
    const slot = Math.min(Math.max(w * 0.92 / COUNT, cover * 0.5), cover * 0.72)
    stage.current.style.setProperty('--w', `${cover}px`)
    board.current.style.transform = `translateY(${(slot * 0.71).toFixed(1)}px) scaleX(${(phase(p, 0.18, 0.36) * (1 - phase(p, 0.58, 0.7))).toFixed(3)})`
    items.current.forEach((element, i) => {
      if (!element) return
      const side = i - MIDDLE
      const order = i === MIDDLE ? COUNT - 1 : i < MIDDLE ? i : i - 1
      const row = phase(p, 0.06 + (MIDDLE - Math.abs(side)) * 0.015, 0.3 + (MIDDLE - Math.abs(side)) * 0.015)
      const end = phase(p, 0.58, 0.84)
      let x = mix(WILD[i] * cover * 0.011, side * slot, row)
      let y = mix(WILD[(i + 3) % COUNT] * cover * 0.006, 0, row)
      let turn = mix(WILD[i], 0, row)
      let scale = mix(1, (slot * 0.93) / cover, row)
      let opacity = 1
      if (i === MIDDLE) {
        scale = mix(scale, 1.25, end)
        turn += end * -4
      } else {
        x = mix(x, Math.sign(side) * w * (0.2 + Math.abs(side) * 0.075), end)
        y = mix(y, WILD[i] * h * 0.016, end)
        turn = mix(turn, WILD[i] * 1.3, end)
        scale = mix(scale, 0.52, end)
        opacity = 1 - end * 0.45
      }
      element.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`
      element.style.opacity = opacity.toFixed(2)
      element.style.zIndex = order
    })
  })

  return (
    <section className="journey" id="como-funciona" ref={section}>
      <div className="pin">
        <div className="wrap journey-head">
          <RevealTitle text="Como um livro chega até você" />
          <div className="journey-steps" role="group" aria-label="Passos">
            {STEPS.map(([title], i) => (
              <button key={title} type="button" aria-pressed={i === step} onClick={() => scrollToPin(section.current, [0, 0.46, 1][i])}>{title}</button>
            ))}
          </div>
          <p className="line journey-text" aria-live="polite"><span key={step}>{STEPS[step][1]}</span></p>
        </div>
        <div className="journey-stage" ref={stage} aria-hidden="true">
          <div className="board" ref={board} />
          {list.map((book, i) => (
            <div key={i} className="journey-book" ref={(el) => { items.current[i] = el }}><Face book={book} /></div>
          ))}
        </div>
      </div>
    </section>
  )
}
