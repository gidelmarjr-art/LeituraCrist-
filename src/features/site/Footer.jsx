import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { libraryPath, submitPath } from '../../config/site'
import { clamp, isStill, smooth, useFrame } from './motion'

export default function Footer({ links }) {
  return (
    <footer className="bottom">
      <div className="wrap bottom-grid">
        <div>
          <p className="brand">Leitura em Cristo</p>
          <p className="bottom-note">Livros cristãos indicados por pessoas da igreja.</p>
        </div>
        {links && (
          <nav aria-labelledby="rodape-pagina">
            <h2 id="rodape-pagina">Nesta página</h2>
            {links.filter(([href]) => href.startsWith('#') && !['#biblioteca', '#sobre'].includes(href)).map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          </nav>
        )}
        <nav aria-labelledby="rodape-site">
          <h2 id="rodape-site">Site</h2>
          {!links && <Link to="/">Página inicial</Link>}
          <Link to={libraryPath}>Biblioteca</Link>
          <Link to="/sobre">Sobre</Link>
          <Link to={submitPath}>Indicar um livro</Link>
        </nav>
      </div>
      <div className="wrap bottom-end">
        <p>© {new Date().getFullYear()} Leitura em Cristo</p>
        <a href="#inicio">Voltar ao topo ↑</a>
      </div>
      <Wordmark />
    </footer>
  )
}

const WORDS = ['leitura', 'em cristo']
const CROP = 0.1 // parte da letra cortada pela borda de baixo
const REACH = 100 // alcance do cursor, em px

// Nome em retícula: os pontos formam uma palavra, trocam para a outra e fogem do cursor.
function Wordmark() {
  const canvas = useRef(null)
  const grid = useRef(null)
  const pointer = useRef(null)
  const show = useRef({ from: -1, to: 0, t: 0, started: false, queue: [], dirty: true })

  useEffect(() => {
    const element = canvas.current
    let alive = true
    function build() {
      const width = element.clientWidth
      const cell = Math.max(4, width / 230)
      const cols = Math.floor(width / cell)
      const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      const font = (size) => `800 ${size}px "Schibsted Grotesk Variable", sans-serif`
      const fit = (word) => {
        pen.font = font(100)
        return (cols * 0.975 * 100) / pen.measureText(word).width
      }
      const rows = Math.ceil(fit(WORDS[0]) * (0.76 - CROP))
      // Cada pixel deste desenho vira um ponto; a transparência dá o tamanho dele.
      const masks = WORDS.map((word) => {
        const size = fit(word)
        pen.canvas.width = cols
        pen.canvas.height = rows
        pen.font = font(size)
        pen.textAlign = 'center'
        pen.fillText(word, cols / 2, rows + size * CROP)
        const { data } = pen.getImageData(0, 0, cols, rows)
        return Float32Array.from({ length: cols * rows }, (_, i) => data[i * 4 + 3] / 255)
      })
      const ratio = Math.min(2, window.devicePixelRatio || 1)
      element.style.height = `${rows * cell}px`
      element.width = width * ratio
      element.height = rows * cell * ratio
      grid.current = {
        cell, cols, rows, ratio, masks, shift: new Float32Array(cols * rows * 2),
        dots: Array.from({ length: cols * rows }, (_, i) => i).filter((i) => masks.some((mask) => mask[i] > 0.08)),
      }
      show.current.dirty = true
    }
    let lastWidth = 0
    const observer = new ResizeObserver(() => {
      if (!alive || !element.clientWidth || element.clientWidth === lastWidth) return
      lastWidth = element.clientWidth
      build()
    })
    document.fonts.load('800 100px "Schibsted Grotesk Variable"').finally(() => alive && observer.observe(element))
    return () => {
      alive = false
      observer.disconnect()
    }
  }, [])

  function swap() {
    const s = show.current
    if (s.t < 1) return
    s.from = s.to
    s.to = 1 - s.to
    s.t = 0
  }

  useFrame(canvas, (dt) => {
    const g = grid.current
    const s = show.current
    if (!g) return
    const still = isStill()
    if (!s.started) {
      const box = canvas.current.getBoundingClientRect()
      if (!still && box.top + box.height * 0.45 > window.innerHeight) return
      s.started = true
      if (still) s.t = 1
      else s.queue = [2, 2.4] // pausa antes de cada troca: passa por "em cristo" e volta
    }
    if (s.t < 1) {
      s.t = Math.min(1, s.t + dt / 1.4)
      s.dirty = true
    } else if (s.queue.length && (s.queue[0] -= dt) <= 0) {
      s.queue.shift()
      swap()
    }
    if (!s.dirty && !pointer.current) return

    const { cell, cols, masks, shift, ratio } = g
    const pen = canvas.current.getContext('2d')
    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
    pen.clearRect(0, 0, canvas.current.width, canvas.current.height)
    const plain = new Path2D()
    const lit = new Path2D()
    const ease = 1 - Math.exp(-dt * 11)
    const p = still ? null : pointer.current
    let moving = false
    for (const i of g.dots) {
      const col = i % cols
      const x = (col + 0.5) * cell
      const y = (Math.floor(i / cols) + 0.5) * cell
      let goalX = 0
      let goalY = 0
      if (p) {
        const dx = x - p.x
        const dy = y - p.y
        const far = Math.hypot(dx, dy) || 1
        if (far < REACH) {
          const push = ((REACH - far) * 0.62) / far
          goalX = dx * push
          goalY = dy * push
        }
      }
      const sx = (shift[i * 2] += (goalX - shift[i * 2]) * ease)
      const sy = (shift[i * 2 + 1] += (goalY - shift[i * 2 + 1]) * ease)
      const gone = Math.abs(sx) + Math.abs(sy)
      if (gone > 0.2) moving = true
      // A troca varre da esquerda para a direita.
      const local = smooth(clamp(s.t * 1.7 - (col / cols) * 0.7))
      const before = s.from < 0 ? 0 : masks[s.from][i]
      const size = (before + (masks[s.to][i] - before) * local) * cell * 0.46
      if (size < 0.25) continue
      const path = gone > 5 ? lit : plain
      path.moveTo(x + sx + size, y + sy)
      path.arc(x + sx, y + sy, size, 0, 7)
    }
    pen.fillStyle = '#eef3ec'
    pen.fill(plain)
    pen.fillStyle = '#d8f26b'
    pen.fill(lit)
    s.dirty = moving || s.t < 1
  })

  const follow = (event) => {
    const box = canvas.current.getBoundingClientRect()
    pointer.current = { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const leave = () => {
    pointer.current = null
    show.current.dirty = true
  }
  return <canvas className="wordmark" ref={canvas} aria-hidden="true" onPointerMove={follow} onPointerLeave={leave} onPointerCancel={leave} onClick={() => !isStill() && swap()} />
}
