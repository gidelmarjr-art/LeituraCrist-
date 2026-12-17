import { useSyncExternalStore } from 'react'

// Tema claro ou escuro. O site abre sempre claro; o escuro vale só para quem
// escolher pelo botão. O index.html aplica a escolha antes da página aparecer.
const KEY = 'tema'
const root = document.documentElement
const listeners = new Set()

export const currentTheme = () => (root.dataset.theme === 'dark' ? 'dark' : 'light')

function apply(theme) {
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d1411' : '#fcfdfb')
  listeners.forEach((listener) => listener())
}

// Troca o tema. Com `from` (o botão), a nova cor se abre em círculo a partir dele.
export function toggleTheme(from) {
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  try {
    localStorage.setItem(KEY, next === 'dark' ? 'escuro' : 'claro')
  } catch { /* navegação privada: vale só nesta visita */ }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!from || still || !document.startViewTransition) return apply(next)

  const box = from.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  root.classList.add('theme-swap')
  const swap = document.startViewTransition(() => apply(next))
  swap.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
    )
  })
  swap.finished.finally(() => root.classList.remove('theme-swap'))
}

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const useTheme = () => useSyncExternalStore(subscribe, currentTheme)
