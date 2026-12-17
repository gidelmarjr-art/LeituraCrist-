import { useEffect } from 'react'

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Leitura em Cristo` : 'Leitura em Cristo'
  }, [title])
}
