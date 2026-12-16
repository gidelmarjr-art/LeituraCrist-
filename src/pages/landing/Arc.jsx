import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import Face, { useSpine } from './Face'
import { clamp, isStill, pinProgress, scrollToPin, smooth, useFrame } from './motion'
import { RevealTitle } from './Reveal'

const MAX = 24
const MIN = 15
const THICK = 0.27 // espessura do livro em relação à largura
const EYE = 1500 // a mesma distância do perspective no CSS
const coverWidth = (box) => Math.min(box.width * 0.4, box.height * 0.5)

// Estante em arco: a rolagem passa os livros, e o do centro gira da lombada para a capa.
export default function Arc({ books }) {
  const section = useRef(null)
  const stage = useRef(null)
  const items = useRef([])
  const dot = useRef(null)
  const trigger = useRef(null)
  const position = useRef(null)
  const scrolledAt = useRef(0)
  const [index, setIndex] = useState(0)
  const [opened, setOpened] = useState(null)

  const list = books.slice(0, MAX)
  // Livros suficientes para preencher os dois lados do arco.
  const ring = Array.from({ length: Math.max(list.length, MIN) }, (_, i) => list[i % list.length])
  const last = list.length - 1
  const current = list[index]

  useFrame(section, (dt) => {
    const raw = pinProgress(section.current) * last
    // Cada livro descansa um pouco no centro antes de dar lugar ao próximo.
    const goal = Math.floor(raw) + smooth(clamp(((raw % 1) - 0.2) / 0.6))
    position.current ??= goal
    position.current += (goal - position.current) * (isStill() ? 1 : 1 - Math.exp(-dt * 9))
    const at = position.current
    const nearest = Math.round(at)
    if (nearest !== index) setIndex(nearest)
    if (opened && Math.abs(window.scrollY - scrolledAt.current) > 60) setOpened(null)
    dot.current.style.left = `${last ? (at / last) * 100 : 0}%`

    const cover = coverWidth({ width: stage.current.offsetWidth, height: stage.current.offsetHeight })
    const thick = cover * THICK
    stage.current.style.setProperty('--w', `${cover}px`)
    const half = ring.length / 2
    items.current.forEach((element, i) => {
      if (!element) return
      let d = (i - at) % ring.length
      if (d > half) d -= ring.length
      if (d < -half) d += ring.length
      const far = Math.abs(d)
      const near = Math.min(1, far)
      const x = Math.sign(d) * (near * (cover / 2 + thick * 0.95) + Math.max(0, far - 1) * thick * 1.75)
      const z = -(far ** 1.25) * thick * 1.9
      // De lado, a lombada se volta para quem olha.
      const turn = smooth(near) * 90 - near * 0.8 * Math.atan2(x, EYE - z) * (180 / Math.PI)
      element.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg)`
      element.style.visibility = far > half - 0.6 ? 'hidden' : 'visible'
      element.style.setProperty('--shade', (near * 0.5).toFixed(2))
    })
  })

  const goTo = (i) => scrollToPin(section.current, last ? clamp(i, 0, last) / last : 0)
  function pick(i) {
    const real = i % list.length
    if (real !== index) return goTo(real)
    scrolledAt.current = window.scrollY
    setOpened(current)
  }

  return (
    <section className="arc" id="estante" ref={section} style={{ height: `${100 + Math.max(1, last) * 17}vh` }}>
      <div className="pin" inert={opened ? '' : undefined}>
        <p className="giant giant-left" aria-hidden="true">toma</p>
        <p className="giant giant-right" aria-hidden="true">e lê</p>
        <RevealTitle text="Passe os olhos pela estante" />
        <div className="arc-stage" ref={stage}>
          <div className="arc-shadow" />
          {ring.map((book, i) => (
            <Box key={i} book={book} innerRef={(el) => { items.current[i] = el }} onPick={() => pick(i)} />
          ))}
        </div>
        <div className="arc-caption">
          <button type="button" className="bare" onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Livro anterior"><Arrow /></button>
          <div aria-live="polite">
            <p className="line arc-title"><span key={current.id}>{current.title}</span></p>
            <p className="line"><span key={current.id} style={{ '--d': '60ms' }}>{current.author}</span></p>
            <button type="button" className="cta" ref={trigger} onClick={() => pick(index)}>Abrir o livro</button>
          </div>
          <button type="button" className="bare" onClick={() => goTo(index + 1)} disabled={index === last} aria-label="Próximo livro"><Arrow /></button>
        </div>
        <div className="ruler" aria-hidden="true">
          {list.map((book, i) => <i key={book.id} style={{ left: `${last ? (i / last) * 100 : 0}%` }} />)}
          <b ref={dot} />
        </div>
      </div>
      {opened && <OpenedSheet book={opened} from={stage} onClose={() => setOpened(null)} trigger={trigger} />}
    </section>
  )
}

function Box({ book, innerRef, onPick }) {
  const spine = useSpine(book)
  return (
    <div className="box" ref={innerRef} style={spine} onClick={onPick} aria-hidden="true">
      <span className="box-front"><Face book={book} /></span>
      <span className="box-spine"><b>{book.title}</b><small>{book.author.split(' ').at(-1)}</small></span>
      <span className="box-edge" />
      <span className="box-back" />
    </div>
  )
}

// A folha branca cresce a partir do livro e a capa se revela como papel queimando ao contrário.
function OpenedSheet({ book, from, onClose, trigger }) {
  const sheet = useRef(null)
  const button = useRef(null)
  const face = useRef(null)
  const [leaving, setLeaving] = useState(false)
  const start = useRef(null)

  if (!start.current) {
    const box = from.current.getBoundingClientRect()
    const cover = coverWidth(box)
    const middle = (box.top + box.height / 2) / window.innerHeight * 100
    start.current = {
      '--x': `calc(50% - ${cover / 2}px)`,
      '--top': `calc(${middle}% - ${cover * 0.75}px)`,
      '--bottom': `calc(${100 - middle}% - ${cover * 0.75}px)`,
    }
  }

  useEffect(() => {
    button.current.focus({ preventScroll: true })
    if (isStill()) return
    let frame = 0
    const began = performance.now()
    const burn = (now) => {
      const t = clamp((now - began - 480) / 1000)
      if (t >= 1) {
        face.current.style.clipPath = ''
        return
      }
      const radius = (1 - (1 - t) ** 2.2) * 112
      const points = Array.from({ length: 120 }, (_, i) => {
        const a = (i / 120) * Math.PI * 2
        const rough = 1 + 0.13 * Math.sin(a * 5 + 1) + 0.07 * Math.sin(a * 11 + t * 5) + 0.04 * Math.sin(a * 23) + 0.025 * Math.sin(a * 47)
        return `${(50 + Math.cos(a) * radius * rough * 0.95).toFixed(1)}% ${(52 + Math.sin(a) * radius * rough * 0.8).toFixed(1)}%`
      })
      face.current.style.clipPath = `polygon(${points})`
      frame = requestAnimationFrame(burn)
    }
    face.current.style.clipPath = 'circle(0)'
    frame = requestAnimationFrame(burn)
    return () => cancelAnimationFrame(frame)
  }, [])

  // Ao sair, devolve o foco ao botão que abriu a folha.
  useEffect(() => () => trigger.current?.focus({ preventScroll: true }), [trigger])

  const leave = () => (isStill() ? onClose() : setLeaving(true))
  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && leave()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div
      className={`sheet ${leaving ? 'leaving' : ''}`} ref={sheet} style={start.current} role="dialog" aria-label={book.title}
      onAnimationEnd={(event) => leaving && event.target === sheet.current && onClose()}
    >
      <div className="sheet-in wrap">
        <div className="sheet-text">
          <p className="line"><span style={{ '--d': '520ms' }}>{book.themeName}</span></p>
          <h3 className="line"><span style={{ '--d': '580ms' }}>{book.title}</span></h3>
          <p className="line"><span style={{ '--d': '660ms' }}>de {book.author}</span></p>
          {book.synopsis && <p className="sheet-synopsis" style={{ '--d': '760ms' }}>{book.synopsis}</p>}
          <div className="actions sheet-actions" style={{ '--d': '860ms' }}>
            <Link className="cta" to={`/livro/${book.id}`}>Ver a página do livro<Arrow /></Link>
            <button type="button" className="cta cta-quiet" ref={button} onClick={leave}>Fechar</button>
          </div>
        </div>
        <div className="sheet-cover" ref={face}><Face book={book} /></div>
      </div>
    </div>
  )
}
