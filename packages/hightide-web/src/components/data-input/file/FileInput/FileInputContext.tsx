import { createContext, useContext } from 'react'
import type { FileInputController } from './FileInputController'

export type { FileInputPickFiles } from './FileInputController'

export const FileInputContext = createContext<FileInputController | null>(null)

export function useFileInputController(): FileInputController {
  const context = useContext(FileInputContext)
  if (!context) throw new Error('useFileInputController must be used inside a FileInput.StateManager')
  return context
}
