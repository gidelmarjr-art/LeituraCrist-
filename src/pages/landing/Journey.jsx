import { useRef, useState } from 'react'
import Face from './Face'
import { mix, phase, pinProgress, scrollToPin, useFrame } from './motion'
import { RevealTitle } from './Reveal'

const STEPS = [
  ['Alguém indica', 'Uma pessoa da igreja conta qual livro a ajudou. Leva um minuto, sem criar conta.'],
  ['Vai para a estante', 'O livro ganha lugar junto dos outros, organizado pelo tema.'],
  ['Chega até você', 'Quem está começando encontra um título e já sabe por onde ir.'],
]
const COUNT = 9
const MIDDLE = 4
const WILD = [-17, 11, -6, 15, -3, 8, -13, 5, 19]

// As mesmas capas passam por três arranjos conforme a rolagem: pilha, estante e destaque.
export default function Journey({ books }) {
  const section = useRef(null)
  const stage = useRef(null)
  const items = useRef([])
  const board = useRef(null)
  const [step, setStep] = useState(0)
  const list = Array.from({ length: COUNT }, (_, i) => books[i % books.length])

  useFrame(section, () => {
    const p = pinProgress(section.current)
    const now = p < 0.34 ? 0 : p < 0.7 ? 1 : 2
    if (now !== step) setStep(now)
    const { offsetWidth: w, offsetHeight: h } = stage.current
    const cover = Math.min(h * 0.45, w * 0.4)
    const slot = Math.min(Math.max(w * 0.92 / COUNT, cover * 0.5), cover * 0.72)
    stage.current.style.setProperty('--w', `${cover}px`)
    board.current.style.transform = `translateY(${(slot * 0.71).toFixed(1)}px) scaleX(${(phase(p, 0.3, 0.46) * (1 - phase(p, 0.64, 0.74))).toFixed(3)})`
    items.current.forEach((element, i) => {
      if (!element) return
      const side = i - MIDDLE
      // Pilha: um livro cai depois do outro. O do meio cai por último.
      const order = i === MIDDLE ? COUNT - 1 : i < MIDDLE ? i : i - 1
      const fall = 1 - phase(p, order * 0.022, 0.08 + order * 0.022)
      const row = phase(p, 0.3 + Math.abs(side) * 0.012, 0.44 + Math.abs(side) * 0.012)
      const end = phase(p, 0.64, 0.84)
      let x = mix(WILD[i] * cover * 0.011, side * slot, row)
      let y = mix(WILD[(i + 3) % COUNT] * cover * 0.006 - fall * h, 0, row)
      let turn = mix(WILD[i] + fall * 40, 0, row)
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
              <button key={title} type="button" aria-pressed={i === step} onClick={() => scrollToPin(section.current, [0.26, 0.56, 1][i])}>{title}</button>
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
