import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { FileInputItem } from './fileInputItem'

export type FileInputPickFiles = () => Promise<readonly FileInputItem[] | null | undefined>

export interface FileInputController extends InputController<readonly FileInputItem[], {
  changeValue: (value: readonly FileInputItem[]) => void,
  addFiles: (files: readonly FileInputItem[]) => void,
  removeFile: (id: string) => void,
  setIsOpen: (isOpen: boolean) => void,
  toggleIsOpen: () => void,
  setIsDragging: (isDragging: boolean) => void,
  setIsDragOver: (isDragOver: boolean) => void,
  requestAddFiles: () => void,
  interactionEnd: () => void,
  close: () => void,
}> {
  state: InputController<readonly FileInputItem[]>['state'] & {
    isOpen: boolean,
    isDragging: boolean,
    isDragOver: boolean,
  },
  constraints: InputController<readonly FileInputItem[]>['constraints'] & {
    accept: readonly string[],
    maxFiles?: number,
  },
  config: InputController<readonly FileInputItem[]>['config'] & {
    inputId?: string,
    nativePickerRequest: number,
  },
}
