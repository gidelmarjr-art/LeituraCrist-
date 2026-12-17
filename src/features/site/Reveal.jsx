import { useEffect, useRef, useState } from 'react'

// Marca o elemento com a classe "in" na primeira vez em que ele aparece na tela.
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, style, children, ...rest }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setSeen(true)
      observer.disconnect()
    }, { rootMargin: '0px 0px -12% 0px' })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <Tag ref={ref} className={`${className} ${seen ? 'in' : ''}`} style={{ '--d': `${delay}s`, ...style }} {...rest}>
      {children}
    </Tag>
  )
}

// Título em que cada palavra sobe de trás de uma máscara.
export function RevealTitle({ text }) {
  return (
    <Reveal as="h2" className="title-rise" aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span key={i} aria-hidden="true"><span className="mask"><span style={{ '--i': i }}>{word}</span></span>{' '}</span>
      ))}
    </Reveal>
  )
}
