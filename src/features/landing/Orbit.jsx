import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Arrow from '../../components/Arrow'
import { libraryPath, submitPath } from '../../config/site'
import Face, { useSpine } from '../site/Face'
import { clamp, isStill, useFrame } from '../site/motion'

const SPEED = 0.016 // voltas por segundo

// Caminho arredondado junto às bordas, amostrado para os livros andarem com
// velocidade constante: devolve o ponto em t (0 a 1).
function makePath(a, b) {
  const points = []
  let length = 0
  for (let i = 0; i <= 240; i++) {
    const angle = (i / 240) * Math.PI * 2
    const [c, s] = [Math.cos(angle), Math.sin(angle)]
    const x = a * Math.sign(c) * Math.abs(c) ** 0.72
    const y = b * Math.sign(s) * Math.abs(s) ** 0.72
    if (i) length += Math.hypot(x - points[i - 1][0], y - points[i - 1][1])
    points.push([x, y, length])
  }
  return (t) => {
    const at = (((t % 1) + 1) % 1) * length
    let i = points.findIndex((p) => p[2] >= at)
    if (i < 1) i = 1
    const [p, q] = [points[i - 1], points[i]]
    const f = (at - p[2]) / (q[2] - p[2] || 1)
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
  }
}

export default function Orbit({ books, themes, total }) {
  const stage = useRef(null)
  const items = useRef([])
  const label = useRef(null)
  const closeButton = useRef(null)
  const opener = useRef(null)
  const state = useRef({ turn: 0, velocity: 0, hover: -1, born: 0, drag: null, moved: false, cur: [], goals: [], place: '' })
  const [size, setSize] = useState(null)
  const [mode, setMode] = useState('orbit')
  const [theme, setTheme] = useState(null)
  const [open, setOpen] = useState(-1)
  const [paused, setPaused] = useState(false)
  const [word, setWord] = useState(0)

  // Com poucos livros cadastrados, eles se repetem até fechar a órbita.
  const count = size?.small ? 10 : 14
  const orbit = books.length ? Array.from({ length: count }, (_, i) => books[i % books.length]) : []
  const current = orbit[open]

  useEffect(() => {
    const measure = () => {
      if (!stage.current) return
      const { width: w, height: h } = stage.current.getBoundingClientRect()
      const small = w < 760
      const book = small ? Math.min(w * 0.25, h * 0.13) : Math.min(w * 0.12, h * 0.19)
      const big = small ? Math.min(w * 0.42, h * 0.27) : Math.min(w * 0.22, h * 0.44)
      setSize({ w, h, small, book, big })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [])

  const path = useMemo(() => size && makePath(size.w * (size.small ? 0.55 : 0.43), size.h * (size.small ? 0.43 : 0.49)), [size])

  useEffect(() => {
    if (!books.length || isStill()) return
    const timer = setInterval(() => setWord((n) => n + 1), 1700)
    return () => clearInterval(timer)
  }, [books.length])

  useEffect(() => {
    if (open < 0) return
    closeButton.current.focus({ preventScroll: true })
    const onKey = (event) => {
      if (event.key === 'Escape') close()
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  function show(i, event) {
    if (state.current.moved) return
    opener.current = event.currentTarget
    state.current.hover = -1
    setOpen(i)
  }
  function close() {
    setOpen(-1)
    // No quadro seguinte, quando os livros já voltaram a aceitar foco.
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }
  const step = (by) => setOpen((i) => (i + by + count) % count)
  function pickTheme(slug) {
    setTheme(mode === 'grid' && slug === theme ? null : slug)
    setMode('grid')
  }

  // Cada livro persegue o seu lugar: na órbita, na grade ou aberto.
  function target(i) {
    const { w, h, small, book, big } = size
    const s = state.current
    if (open >= 0) {
      if (i === open) return small ? [big * 0.5, -h * 0.2, -1, 1, 1] : [-w * 0.13, 0, -1, 1, 1]
      const [x, y] = path(i / count + s.turn)
      return [x * 1.5, y * 1.5, 0, book / big, 0]
    }
    if (mode === 'grid') {
      const cols = small ? 5 : 7
      const gap = small ? 12 : 22
      const rows = Math.ceil(count / cols)
      const cell = Math.min((w * (small ? 0.9 : 0.8) - gap * (cols - 1)) / cols, (h * 0.5) / rows / 1.5 - gap / 1.5)
      const x = ((i % cols) - (cols - 1) / 2) * (cell + gap)
      const y = h * 0.21 + (Math.floor(i / cols) - (rows - 1) / 2) * (cell * 1.5 + gap)
      const dim = theme && orbit[i].theme !== theme
      return [x, y, 0, (cell / big) * (i === s.hover ? 1.08 : 1), dim ? 0.12 : 1]
    }
    const [x, y] = path(i / count + s.turn)
    const lift = i === s.hover ? 1.1 : 1
    return [x, y, Math.sin(i * 2.4) * 13, (book / big) * lift, 1]
  }

  useFrame(stage, (dt) => {
    if (!size || !orbit.length) return
    const s = state.current
    const still = isStill()
    s.born += dt
    s.velocity *= Math.exp(-dt * 1.8)
    const rest = open >= 0 || paused || still || s.drag ? 0 : s.hover >= 0 ? 0.12 : 1
    s.turn += dt * (SPEED * rest + s.velocity)
    // Enquanto o arranjo é o mesmo, o livro anda junto com o seu lugar; assim a
    // órbita não encolhe quando gira rápido.
    const place = `${mode}${open}${size.w}x${size.h}`
    const moving = place === s.place
    s.place = place
    orbit.forEach((_, i) => {
      const element = items.current[i]
      if (!element) return
      const goal = target(i)
      // No começo, os livros saem do centro um depois do outro.
      const cur = (s.cur[i] ??= still ? [...goal] : [0, size.h * 0.12, -30, 0.05, 0])
      const before = s.goals[i]
      s.goals[i] = goal
      if (!still && s.born < 0.35 + i * 0.07) return
      if (moving && before) {
        cur[0] += goal[0] - before[0]
        cur[1] += goal[1] - before[1]
      }
      const follow = still ? 1 : 1 - Math.exp(-dt * (i === open ? 8 : 6.5))
      goal.forEach((value, k) => { cur[k] += (value - cur[k]) * follow })
      element.style.transform = `translate(-50%, -50%) translate3d(${cur[0].toFixed(2)}px, ${cur[1].toFixed(2)}px, 0) rotate(${cur[2].toFixed(2)}deg) scale(${cur[3].toFixed(4)})`
      element.style.opacity = cur[4].toFixed(3)
    })
  })

  // Arrastar gira a órbita, e soltar mantém o embalo.
  function angleAt(event) {
    const box = stage.current.getBoundingClientRect()
    return Math.atan2((event.clientY - box.top - box.height / 2) / box.height, (event.clientX - box.left - box.width / 2) / box.width)
  }
  function onDown(event) {
    state.current.moved = false
    if (open >= 0 || mode !== 'orbit' || event.button !== 0) return
    state.current.drag = { angle: angleAt(event), x: event.clientX, y: event.clientY, time: event.timeStamp }
  }
  function onMove(event) {
    const s = state.current
    if (event.pointerType === 'mouse') {
      // A etiqueta passa para a esquerda do cursor quando não cabe à direita.
      const box = stage.current.getBoundingClientRect()
      const x = event.clientX - box.left
      const own = label.current.offsetWidth
      label.current.style.transform = `translate(${x + 16 + own > box.width ? x - own - 10 : x + 16}px, ${event.clientY - box.top + 18}px)`
    }
    if (!s.drag) return
    if (!s.moved && Math.hypot(event.clientX - s.drag.x, event.clientY - s.drag.y) < 6) return
    if (!s.moved) {
      s.moved = true
      stage.current.setPointerCapture(event.pointerId)
    }
    const angle = angleAt(event)
    let delta = angle - s.drag.angle
    if (delta > Math.PI) delta -= Math.PI * 2
    if (delta < -Math.PI) delta += Math.PI * 2
    s.turn += delta / (Math.PI * 2)
    s.velocity = clamp(delta / (Math.PI * 2) / Math.max(0.008, (event.timeStamp - s.drag.time) / 1000), -1.2, 1.2)
    s.drag.angle = angle
    s.drag.time = event.timeStamp
  }
  function onUp() {
    state.current.drag = null
    // Só depois do clique que encerra o arraste, para ele não abrir um livro.
    setTimeout(() => { state.current.moved = false })
  }

  function hover(i) {
    state.current.hover = i
    const book = orbit[i]
    label.current.classList.toggle('on', Boolean(book) && open < 0)
    if (book) label.current.replaceChildren(Object.assign(document.createElement('b'), { textContent: book.title }), ` ${book.author}`)
  }

  return (
    <section
      className={`orbit mode-${mode} ${open >= 0 ? 'is-open' : ''}`} ref={stage}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
    >
      <div className="orbit-text" inert={(open >= 0) ? '' : undefined}>
        {total > 0 && <p className="pill"><b>{total} livros</b> indicados por pessoas da igreja</p>}
        <h1 aria-label="Comece no começo">
          <span aria-hidden="true" className="line"><span>Comece</span></span>
          <span aria-hidden="true" className="line"><span>no{' '}
            <span className="word-book">
              {books.length > 0 && <span key={word} className="word-swap"><Face book={books[word % books.length]} /></span>}
            </span>{' '}começo.</span></span>
        </h1>
        <p className="lead">Livros cristãos para dar o primeiro passo na fé ou encontrar a próxima leitura.</p>
        <div className="actions">
          <button type="button" className="cta" onClick={() => { setTheme(null); setMode(mode === 'grid' ? 'orbit' : 'grid') }} disabled={!orbit.length}>
            {mode === 'grid' ? 'Voltar à órbita' : 'Ver os livros'}<Arrow />
          </button>
          <Link className="cta cta-quiet" to={submitPath}>Indicar um livro</Link>
        </div>
        <div className="themes" role="group" aria-label="Filtrar por tema">
          {themes.slice(0, 4).map((t) => (
            <button key={t.slug} type="button" aria-pressed={mode === 'grid' && theme === t.slug} onClick={() => pickTheme(t.slug)}>
              {t.name} <small>{t.books.length}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="orbit-books" style={size ? { '--big': `${size.big}px` } : undefined}>
        {size && orbit.map((book, i) => (
          <OrbitBook key={i} book={book} open={i === open} hidden={open >= 0 && i !== open}
            innerRef={(el) => { items.current[i] = el }} onOpen={(event) => show(i, event)} onHover={(on) => hover(on ? i : -1)} />
        ))}
      </div>

      {current && (
        <div className="opened" role="dialog" aria-label={current.title}>
          <button type="button" className="round opened-close" ref={closeButton} onClick={close} aria-label="Fechar o livro">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <div className="opened-text" key={open}>
            <p>{current.themeName}</p>
            <h2>{current.title}</h2>
            <p>de {current.author}</p>
            {current.synopsis && <p className="opened-synopsis">{current.synopsis}</p>}
            <div className="actions"><Link className="cta" to={`${libraryPath}/${current.id}`}>Ver a página do livro<Arrow /></Link></div>
          </div>
          <div className="opened-nav">
            <button type="button" className="round" onClick={() => step(-1)} aria-label="Livro anterior"><Arrow /></button>
            <button type="button" className="round" onClick={() => step(1)} aria-label="Próximo livro"><Arrow /></button>
          </div>
        </div>
      )}

      <div className="orbit-foot" inert={(open >= 0) ? '' : undefined}>
        <p><b>Arraste</b> para girar <b>Clique</b> para abrir</p>
        <div className="switch">
          <button type="button" aria-pressed={mode === 'orbit'} onClick={() => setMode('orbit')}>Órbita</button>
          <button type="button" aria-pressed={mode === 'grid'} onClick={() => { setTheme(null); setMode('grid') }}>Grade</button>
          <button type="button" className="switch-pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Girar' : 'Pausar'}</button>
        </div>
      </div>
      <div className="cursor-label" ref={label} aria-hidden="true" />
    </section>
  )
}

function OrbitBook({ book, open, hidden, innerRef, onOpen, onHover }) {
  const spine = useSpine(book)
  return (
    <button
      type="button" ref={innerRef} className={`orbit-book ${open ? 'open' : ''}`} style={{ ...spine, opacity: 0 }}
      aria-label={`Abrir ${book.title}, de ${book.author}`} tabIndex={hidden || open ? -1 : 0} disabled={hidden}
      onClick={onOpen} onPointerEnter={() => onHover(true)} onPointerLeave={() => onHover(false)}
      onFocus={() => onHover(true)} onBlur={() => onHover(false)} onDragStart={(event) => event.preventDefault()}
    >
      <span className="orbit-page">
        <small>{book.themeName}</small>
        <b>{book.title}</b>
        <span>{book.synopsis || 'Indicado por alguém da igreja para quem procura a próxima leitura.'}</span>
        <small>{book.author}</small>
      </span>
      <span className="orbit-cover"><Face book={book} /><span className="orbit-inside" /></span>
    </button>
  )
}
