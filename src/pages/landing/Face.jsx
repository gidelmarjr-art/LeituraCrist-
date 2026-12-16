import { useEffect, useState } from 'react'

// Livros sem capa enviada ganham uma capa tipográfica: [fundo, texto, forma].
const PALETTES = [
  ['#f0532d', '#17110d', '#17110d'],
  ['#1f4fd8', '#ffffff', '#9db8ff'],
  ['#f3e64a', '#14140f', '#14140f'],
  ['#124a35', '#f7f1de', '#f7f1de'],
  ['#c9b5f2', '#161222', '#f7ee3d'],
  ['#f4f1e8', '#151515', '#e2452b'],
  ['#171917', '#f4efe2', '#c9f24a'],
  ['#b4bfc0', '#141819', '#141819'],
]

const rings = [20, 36, 52, 68, 84]
const MOTIFS = [
  <circle key="m" cx="100" cy="215" r="66" />,
  <g key="m" fill="none" stroke="currentColor" strokeWidth="7">{rings.map((r) => <circle key={r} cx="100" cy="300" r={r * 1.45} />)}</g>,
  <path key="m" d="M92 150h18v48h44v18h-44v84H92v-84H48v-18h44z" />,
  <g key="m">{Array.from({ length: 63 }, (_, i) => <circle key={i} cx={16 + (i % 9) * 21} cy={165 + Math.floor(i / 9) * 21} r={2 + Math.floor(i / 9) * 1.25} />)}</g>,
  <g key="m" fill="none" stroke="currentColor" strokeWidth="9">{[78, 56, 34, 12].map((r) => <path key={r} d={`M${100 - r} 310V${232 - r * 0.2}a${r} ${r} 0 0 1 ${2 * r} 0V310`} />)}</g>,
  <g key="m"><path d="M100 300c0-70 24-112 74-128 8 62-18 104-74 128z" /><path d="M96 300c0-50-18-82-62-96-6 48 14 78 62 96z" /></g>,
  <path key="m" d="M0 300v-30h50v-30h50v-30h50v-30h50v120z" />,
  <g key="m" fill="none" stroke="currentColor" strokeWidth="6">{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M-10 ${185 + i * 20}q27-26 55 0t55 0 55 0 55 0`} />)}</g>,
]

export const paletteOf = (book) => PALETTES[book.look % PALETTES.length]

export default function Face({ book }) {
  const [failed, setFailed] = useState(false)
  useEffect(() => setFailed(false), [book.cover_url])

  if (book.cover_url && !failed) {
    return <span className="face"><img src={book.cover_url} alt="" draggable="false" onError={() => setFailed(true)} /></span>
  }
  const [background, ink, shape] = paletteOf(book)
  const longest = Math.max(...book.title.split(/\s+/).map((word) => word.length))
  const size = Math.min(book.title.length <= 14 ? 22 : book.title.length <= 26 ? 17 : 13.5, 140 / longest)
  return (
    <span className="face face-art" style={{ background, color: ink }}>
      <svg viewBox="0 0 200 300" style={{ color: shape }} fill="currentColor" aria-hidden="true">{MOTIFS[(book.look * 5 + 2) % MOTIFS.length]}</svg>
      <span className="face-title" style={{ fontSize: `${size}cqw` }}>{book.title}</span>
      <span className="face-author">{book.author}</span>
    </span>
  )
}

const cache = new Map()

// Cor da lombada: a média da borda esquerda da capa, para uma continuar na outra.
export function useSpine(book) {
  const [spine, setSpine] = useState(() => cache.get(book.cover_url) ?? paletteOf(book))
  useEffect(() => {
    if (!book.cover_url || cache.has(book.cover_url)) return
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 12
      canvas.height = 18
      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0, 12, 18)
      const { data } = context.getImageData(0, 0, 2, 18)
      const rgb = [0, 1, 2].map((c) => data.reduce((sum, v, i) => (i % 4 === c ? sum + v : sum), 0) / (data.length / 4))
      const light = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000 > 140
      const found = [`rgb(${rgb.map(Math.round)})`, light ? '#111512' : '#ffffff']
      cache.set(book.cover_url, found)
      setSpine(found)
    }
    image.src = book.cover_url
  }, [book.cover_url])
  return { '--spine': spine[0], '--spine-ink': spine[1] }
}
