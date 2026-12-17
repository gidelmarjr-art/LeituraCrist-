import { useEffect, useRef } from 'react'

export const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const mix = (a, b, t) => a + (b - a) * t
export const smooth = (t) => t * t * (3 - 2 * t)
// Parte de p entre a e b, de 0 a 1, já suavizada.
export const phase = (p, a, b) => smooth(clamp((p - a) / (b - a)))
export const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Chama draw(dt) a cada quadro, só enquanto o elemento está na tela.
export function useFrame(ref, draw) {
  const latest = useRef(draw)
  latest.current = draw
  useEffect(() => {
    let frame = 0
    let last = 0
    const tick = (now) => {
      if (ref.current) latest.current(Math.min(0.05, last ? (now - last) / 1000 : 0.016))
      last = now
      frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      last = 0
      if (entry.isIntersecting) frame = requestAnimationFrame(tick)
    })
    observer.observe(ref.current)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [ref])
}

// Quanto já rolou de um palco fixo, de 0 (encostou no topo) a 1 (fim).
export function pinProgress(element) {
  const box = element.getBoundingClientRect()
  return clamp(-box.top / (box.height - window.innerHeight))
}

// Rola a página até o ponto p (0 a 1) de um palco fixo.
export function scrollToPin(element, p) {
  const box = element.getBoundingClientRect()
  window.scrollTo({
    top: box.top + window.scrollY + p * (box.height - window.innerHeight),
    behavior: isStill() ? 'auto' : 'smooth',
  })
}
