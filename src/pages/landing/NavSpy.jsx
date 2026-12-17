import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

// Item do menu que corresponde ao que está na tela: a seção em vista ou, entre
// os itens que são páginas (sem #), a página aberta.
export function useActive(links) {
  const { pathname } = useLocation()
  const [active, setActive] = useState(null)
  const key = links.map(([href]) => href).join()

  useEffect(() => {
    const all = key.split(',')
    const ids = all.filter((href) => href.startsWith('#'))
    let frame = 0
    const read = () => {
      frame = 0
      const line = window.innerHeight * 0.42
      setActive(ids.find((id) => {
        const box = document.getElementById(id.slice(1))?.getBoundingClientRect()
        return box && box.top <= line && box.bottom > line
      }) ?? all.find((href) => href === pathname) ?? null)
    }
    const onScroll = () => { frame ||= requestAnimationFrame(read) }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [key, pathname])

  return active
}

// Menu do topo: a marcação desliza até o item ativo.
export default function NavSpy({ links }) {
  const nav = useRef(null)
  const mark = useRef(null)
  const active = useActive(links)
  const key = links.map(([href]) => href).join()

  useLayoutEffect(() => {
    const place = () => {
      const link = active && nav.current.querySelector(`a[href="${active}"]`)
      const style = mark.current.style
      if (!link) {
        style.opacity = 0
        return
      }
      // Ao aparecer, já nasce no lugar; depois disso, desliza.
      if (style.opacity !== '1') {
        style.transition = 'opacity 0.3s'
        requestAnimationFrame(() => requestAnimationFrame(() => { style.transition = '' }))
      }
      style.transform = `translateX(${link.offsetLeft}px)`
      style.width = `${link.offsetWidth}px`
      style.opacity = 1
    }
    place()
    // A largura dos itens muda quando a fonte termina de carregar.
    const observer = new ResizeObserver(place)
    observer.observe(nav.current)
    return () => observer.disconnect()
  }, [active, key])

  return (
    <nav className="spy" aria-label="Principal" ref={nav}>
      <span className="spy-mark" ref={mark} aria-hidden="true" />
      {links.map(([href, label]) => {
        const current = href === active
        return href.startsWith('#')
          ? <a key={href} href={href} aria-current={current ? 'location' : undefined}>{label}</a>
          : <Link key={href} to={href} aria-current={current ? 'page' : undefined}>{label}</Link>
      })}
    </nav>
  )
}
