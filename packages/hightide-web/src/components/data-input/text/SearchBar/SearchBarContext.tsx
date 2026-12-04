import { createContext, useContext } from 'react'
import type { SearchBarController } from './SearchBarController'

export const SearchBarContext = createContext<SearchBarController | null>(null)

export function useSearchBarContext(): SearchBarController {
  const context = useContext(SearchBarContext)
  if (!context) throw new Error('useSearchBarContext must be used inside a SearchBar.StateManager')
  return context
}
