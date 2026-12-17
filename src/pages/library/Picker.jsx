import { useEffect, useId, useRef, useState } from 'react'

// Escolha de uma opção em lista que abre sob o botão, no lugar do <select>.
// Teclado: setas, Home e End movem; Enter ou Espaço escolhe; Esc fecha.
export default function Picker({ label, value, options, onChange }) {
  const id = useId()
  const box = useRef(null)
  const button = useRef(null)
  const list = useRef(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const chosen = Math.max(0, options.findIndex(([key]) => key === value))

  // Fecha ao clicar fora ou quando o foco sai do componente.
  useEffect(() => {
    if (!open) return
    const away = (event) => !box.current.contains(event.target) && setOpen(false)
    document.addEventListener('pointerdown', away)
    document.addEventListener('focusin', away)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('focusin', away)
    }
  }, [open])

  useEffect(() => {
    if (open) list.current.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  function show(at = chosen) {
    setActive(at)
    setOpen(true)
    requestAnimationFrame(() => list.current?.focus())
  }

  function pick(i) {
    onChange(options[i][0])
    setOpen(false)
    button.current.focus()
  }

  function onButtonKey(event) {
    if (event.key === 'Escape') setOpen(false)
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      show()
    }
  }

  function onListKey(event) {
    const last = options.length - 1
    const moves = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }
    if (event.key in moves) setActive(moves[event.key])
    else if (event.key === 'Enter' || event.key === ' ') pick(active)
    else if (event.key === 'Escape' || event.key === 'Tab') {
      setOpen(false)
      if (event.key === 'Escape') button.current.focus()
      if (event.key === 'Tab') return
    } else return
    event.preventDefault()
  }

  return (
    <div className="picker" ref={box}>
      <span className="picker-label" id={`${id}-rotulo`}>{label}</span>
      <button
        type="button" ref={button} aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${id}-rotulo ${id}-valor`}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={onButtonKey}
      >
        <span id={`${id}-valor`}>{options[chosen][1]}</span>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
      </button>
      <ul
        role="listbox" tabIndex={-1} ref={list} hidden={!open} aria-labelledby={`${id}-rotulo`}
        aria-activedescendant={open ? `${id}-${active}` : undefined} onKeyDown={onListKey}
      >
        {options.map(([key, text, hint], i) => (
          <li
            key={key} id={`${id}-${i}`} data-i={i} role="option" aria-selected={i === chosen} className={i === active ? 'on' : undefined}
            onPointerMove={() => setActive(i)} onClick={() => pick(i)}
          >
            <span>{text}</span>
            {hint && <small>{hint}</small>}
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg>
          </li>
        ))}
      </ul>
    </div>
  )
}
