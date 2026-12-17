// Busca do topo. Na grade filtra enquanto a pessoa digita; na página do livro,
// Enter leva para a grade.
export default function SearchBox({ value, onChange, onSubmit }) {
  return (
    <form
      className="search" role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.(new FormData(event.currentTarget).get('busca').trim())
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" /><path d="m15.500 15.500 5 5" /></svg>
      <input
        name="busca" type="search" aria-label="Buscar por título ou autor" placeholder="Buscar por título ou autor" autoComplete="off" enterKeyHint="search"
        {...(onChange ? { value, onChange: (event) => onChange(event.target.value) } : { defaultValue: '' })}
      />
    </form>
  )
}
