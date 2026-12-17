import { useState } from 'react'

// Teto do eixo em número redondo, para as marcas ficarem legíveis.
function niceTop(max) {
  if (max <= 4) return Math.max(1, max)
  const power = 10 ** Math.floor(Math.log10(max))
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((m) => m * power).find((v) => v >= max)
}

// Colunas de uma série só, com dica ao passar o mouse ou usar as setas do teclado
// e a mesma informação em tabela.
export default function Columns({ data, unit, caption }) {
  const [active, setActive] = useState(null)
  const top = niceTop(Math.max(...data.map((d) => d.value)))
  const ticks = top % 2 === 0 ? [top, top / 2, 0] : [top, 0]
  const shown = active ?? null
  const words = (value) => `${value} ${value === 1 ? unit[0] : unit[1]}`

  function key(event) {
    const moves = { ArrowRight: 1, ArrowLeft: -1, Home: -Infinity, End: Infinity }
    if (!(event.key in moves)) return
    event.preventDefault()
    const from = active ?? data.length - 1
    setActive(Math.min(data.length - 1, Math.max(0, from + moves[event.key])))
  }

  return (
    <figure className="cols">
      <div className="cols-chart">
        <div className="cols-ticks" aria-hidden="true">{ticks.map((t) => <span key={t}>{t}</span>)}</div>
        <div
          className="cols-plot" tabIndex={0} role="img" style={{ '--n': data.length }}
          aria-label={`${caption}. ${shown === null ? 'Use as setas para ler cada coluna.' : `${data[shown].long}: ${words(data[shown].value)}`}`}
          onKeyDown={key} onMouseLeave={() => setActive(null)} onBlur={() => setActive(null)}
        >
          {ticks.slice(0, -1).map((t) => <i key={t} className="cols-grid" style={{ bottom: `${(t / top) * 100}%` }} />)}
          {data.map((d, i) => (
            <div key={d.key} className={`cols-slot ${shown === i ? 'on' : ''}`} onMouseEnter={() => setActive(i)}>
              {d.value > 0 && <span className="cols-bar" style={{ height: `${(d.value / top) * 100}%` }} />}
            </div>
          ))}
          {shown !== null && (
            <div className={`cols-tip ${shown > data.length * 0.7 ? 'left' : ''}`} style={{ left: `${((shown + 0.5) / data.length) * 100}%` }}>
              <b>{words(data[shown].value)}</b>
              <span>{data[shown].long}</span>
            </div>
          )}
        </div>
      </div>
      <div className="cols-axis" aria-hidden="true">
        <span>{data[0].label}</span><span>{data[Math.floor(data.length / 2)].label}</span><span>{data.at(-1).label}</span>
      </div>
      <details className="cols-table">
        <summary>Ver em tabela</summary>
        <table>
          <caption className="sr-only">{caption}</caption>
          <thead><tr><th scope="col">Período</th><th scope="col">{unit[1][0].toUpperCase() + unit[1].slice(1)}</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.key}><td>{d.long}</td><td>{d.value}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  )
}

// Barras deitadas com nome e número, para rankings curtos.
export function Bars({ rows, unit, empty }) {
  if (!rows.length) return <p className="dash-empty">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <ol className="bars">
      {rows.map((row) => (
        <li key={row.key ?? row.id} title={`${row.value} ${row.value === 1 ? unit[0] : unit[1]}`}>
          <span className="bars-name">{row.name}</span>
          <span className="bars-track"><span className="bars-fill" style={{ width: `${(row.value / max) * 100}%` }} /></span>
          <span className="bars-value">{row.value}</span>
        </li>
      ))}
    </ol>
  )
}
