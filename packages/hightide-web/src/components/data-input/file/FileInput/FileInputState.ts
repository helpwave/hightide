import type { FileInputController } from './FileInputController'
import {
  fileInputItemMatchesAccept,
  mergeFileInputItems,
  resolveFileInputMaxFiles,
  type FileInputItem
} from './fileInputItem'

export type FileInputState = FileInputController['state']
export type FileInputConstraints = FileInputController['constraints']

export type FileInputEvent =
  | { type: 'changeValue', value: readonly FileInputItem[] }
  | { type: 'addFiles', files: readonly FileInputItem[] }
  | { type: 'removeFile', id: string }
  | { type: 'setOpen', isOpen: boolean }
  | { type: 'toggleOpen' }
  | { type: 'setDragging', isDragging: boolean }
  | { type: 'setDragOver', isDragOver: boolean }

export function sameFileInputItems(
  left: readonly FileInputItem[],
  right: readonly FileInputItem[]
): boolean {
  return left.length === right.length && left.every((item, index) => item === right[index])
}

function isSingleFile(constraints: FileInputConstraints): boolean {
  return resolveFileInputMaxFiles(constraints.maxFiles) === 1
}

function canDrag(state: FileInputState, constraints: FileInputConstraints): boolean {
  return constraints.interactionMode === 'editable'
    && state.isOpen
    && !isSingleFile(constraints)
    && state.value.length < resolveFileInputMaxFiles(constraints.maxFiles)
}

function withoutDrag(state: FileInputState): FileInputState {
  if (!state.isDragging && !state.isDragOver) return state
  return { ...state, isDragging: false, isDragOver: false }
}

function applyOpen(state: FileInputState, constraints: FileInputConstraints, isOpen: boolean): FileInputState {
  if (isSingleFile(constraints)) return withoutDrag(state.isOpen ? { ...state, isOpen: false } : state)
  if (isOpen) {
    if (state.isOpen) return state
    return { ...state, isOpen: true }
  }
  if (!state.isOpen && !state.isDragging && !state.isDragOver) return state
  return { ...state, isOpen: false, isDragging: false, isDragOver: false }
}

function isValueWrite(event: FileInputEvent): boolean {
  return event.type === 'changeValue' || event.type === 'addFiles' || event.type === 'removeFile'
}

export function fileInputStateTransition(
  state: FileInputState,
  constraints: FileInputConstraints,
  event: FileInputEvent
): FileInputState {
  if (constraints.interactionMode === 'disabled') {
    if (event.type === 'setDragging' && !event.isDragging && state.isDragging) {
      return { ...state, isDragging: false }
    }
    if (event.type === 'setDragOver' && !event.isDragOver && state.isDragOver) {
      return { ...state, isDragOver: false }
    }
    return state
  }
  if (isValueWrite(event) && constraints.interactionMode !== 'editable') return state

  switch (event.type) {
  case 'changeValue':
    if (sameFileInputItems(state.value, event.value)) return state
    return { ...state, value: event.value }
  case 'addFiles': {
    const incoming = event.files.filter((file) => fileInputItemMatchesAccept(file, constraints.accept))
    if (incoming.length === 0) return state
    const value = mergeFileInputItems(state.value, incoming, constraints.maxFiles)
    if (sameFileInputItems(state.value, value)) return state
    return { ...state, value }
  }
  case 'removeFile': {
    if (!state.value.some((file) => file.id === event.id)) return state
    return { ...state, value: state.value.filter((file) => file.id !== event.id) }
  }
  case 'setDragging': {
    if (!canDrag(state, constraints)) return state.isDragging ? { ...state, isDragging: false } : state
    if (state.isDragging === event.isDragging) return state
    return { ...state, isDragging: event.isDragging }
  }
  case 'setDragOver': {
    if (!canDrag(state, constraints)) return state.isDragOver ? { ...state, isDragOver: false } : state
    if (state.isDragOver === event.isDragOver) return state
    return { ...state, isDragOver: event.isDragOver }
  }
  case 'setOpen':
    return applyOpen(state, constraints, event.isOpen)
  case 'toggleOpen':
    return applyOpen(state, constraints, !state.isOpen)
  }
}
