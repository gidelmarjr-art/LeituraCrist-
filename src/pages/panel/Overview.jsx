import { Link } from 'react-router-dom'
import Columns, { Bars } from './Columns'
import { byTheme, change, sentBetween, sentByWeek, topViews, visitsBetween, visitsByDay } from './stats'

function Tile({ label, value, note, to }) {
  const body = (
    <>
      <span className="tile-label">{label}</span>
      <b className="tile-value">{value.toLocaleString('pt-BR')}</b>
      {note && <span className="tile-note">{note}</span>}
    </>
  )
  return to ? <Link className="dash-tile dash-tile-link" to={to}>{body}</Link> : <div className="dash-tile">{body}</div>
}

function versus(now, before) {
  const delta = change(now, before)
  if (delta === null) return 'Sem os 30 dias anteriores para comparar'
  if (delta === 0) return 'Igual aos 30 dias anteriores'
  return `${delta > 0 ? '↑' : '↓'} ${Math.abs(delta)}% em relação aos 30 dias anteriores`
}

export default function Overview({ books, categories, views }) {
  const live = books.filter((b) => b.status === 'aprovado')
  const waiting = books.filter((b) => b.status === 'pendente')
  const visits = visitsBetween(views, 0, 30)
  const sent = sentBetween(books, 0, 30)
  const days = visitsByDay(views)
  const top = topViews(views, books)
  const noCover = live.filter((b) => !b.cover_url)
  const noSynopsis = live.filter((b) => !b.synopsis)

  return (
    <div className="dash-grid">
      {waiting.length > 0 && (
        <Link className="dash-callout" to="?aba=analise">
          <span><b>{waiting.length} {waiting.length === 1 ? 'livro aguarda' : 'livros aguardam'} análise.</b> Só aparecem no site depois de aprovados.</span>
          <span className="dash-callout-go">Analisar agora →</span>
        </Link>
      )}

      <section className="dash-tiles" aria-label="Números principais">
        <Tile label="Livros no site" value={live.length} note={`${categories.length} temas`} />
        <Tile label="Aguardando análise" value={waiting.length} note={waiting.length ? 'Abrir a fila' : 'Nada pendente'} to="?aba=analise" />
        <Tile label="Visitas nos últimos 30 dias" value={visits} note={versus(visits, visitsBetween(views, 30, 60))} />
        <Tile label="Indicações nos últimos 30 dias" value={sent} note={versus(sent, sentBetween(books, 30, 60))} />
      </section>

      <section className="dash-card dash-wide">
        <h2>Visitas por dia</h2>
        <p className="dash-sub">Cada página conta uma vez por visita. Últimos 30 dias.</p>
        {days.some((d) => d.value)
          ? <Columns data={days} unit={['visita', 'visitas']} caption="Visitas por dia nos últimos 30 dias" />
          : <p className="dash-empty">As visitas começam a ser contadas a partir de agora. Volte amanhã para ver o primeiro dia.</p>}
      </section>

      <section className="dash-card">
        <h2>Páginas mais abertas</h2>
        <p className="dash-sub">Últimos 30 dias.</p>
        <Bars rows={top.pages.slice(0, 6)} unit={['visita', 'visitas']} empty="Nenhuma visita ainda." />
      </section>

      <section className="dash-card dash-half">
        <h2>Indicações por semana</h2>
        <p className="dash-sub">Livros enviados pelo formulário, aprovados ou não. Últimas 12 semanas.</p>
        <Columns data={sentByWeek(books)} unit={['indicação', 'indicações']} caption="Indicações por semana nas últimas 12 semanas" />
      </section>

      <section className="dash-card dash-half">
        <h2>Livros por tema</h2>
        <p className="dash-sub">Só os que estão no site.</p>
        <Bars rows={byTheme(live, categories)} unit={['livro', 'livros']} empty="Nenhum livro no site ainda." />
      </section>

      <section className="dash-card dash-half">
        <h2>Livros mais abertos</h2>
        <p className="dash-sub">Páginas de livro na Biblioteca. Últimos 30 dias.</p>
        <Bars rows={top.books.slice(0, 8).map((r) => ({ ...r, name: r.book.title }))} unit={['abertura', 'aberturas']} empty="Nenhum livro aberto ainda." />
      </section>

      <section className="dash-card dash-half">
        <h2>Para completar</h2>
        <p className="dash-sub">Livros do site que ainda podem ganhar capa ou sinopse.</p>
        <dl className="dash-gaps">
          <div><dt>Sem capa</dt><dd>{noCover.length}</dd></div>
          <div><dt>Sem sinopse</dt><dd>{noSynopsis.length}</dd></div>
        </dl>
        {(noCover.length > 0 || noSynopsis.length > 0) && (
          <ul className="dash-gap-list">
            {[...new Set([...noCover, ...noSynopsis])].slice(0, 6).map((b) => (
              <li key={b.id}><Link to={`/biblioteca/${b.id}`} target="_blank">{b.title}</Link> <span>{[!b.cover_url && 'capa', !b.synopsis && 'sinopse'].filter(Boolean).join(' e ')}</span></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
