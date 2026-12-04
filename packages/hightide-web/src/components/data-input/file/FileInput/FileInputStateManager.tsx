import type { ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useControllableState, useStableEvent, useUpdatingValueRef } from '@helpwave/hightide-utils/hooks'
import type { DOMInputStateManagerProps } from '../../domInput'
import { SafeGlobals } from '../../../../utils/safeGlobals'
import { FileInputContext } from './FileInputContext'
import type { FileInputController, FileInputPickFiles } from './FileInputController'
import {
  fileInputStateTransition,
  sameFileInputItems,
  type FileInputEvent,
  type FileInputState
} from './FileInputState'
import { isFileDataTransfer, resolveFileInputMaxFiles, type FileInputItem } from './fileInputItem'

export type { FileInputPickFiles } from './FileInputController'

export type FileInputStateManagerProps = DOMInputStateManagerProps<FileInputState, FileInputEvent> & {
  isOpen?: boolean,
  initialIsOpen?: boolean,
  onIsOpenChange?: (isOpen: boolean) => void,
  isDragging?: boolean,
  initialIsDragging?: boolean,
  onIsDraggingChange?: (isDragging: boolean) => void,
  isDragOver?: boolean,
  initialIsDragOver?: boolean,
  onIsDragOverChange?: (isDragOver: boolean) => void,
  onClose?: () => void,
  accept?: readonly string[],
  maxFiles?: number,
  pickFiles?: FileInputPickFiles,
  children?: ReactNode,
}

export function FileInputStateManager({
  state: controlledState,
  onEvent,
  value: controlledValue,
  initialValue,
  onValueChange,
  onInteractionEnd,
  interactionMode = 'editable',
  isInvalid = false,
  isRequired = false,
  id,
  children,
  isOpen: controlledIsOpen,
  initialIsOpen = false,
  onIsOpenChange,
  isDragging: controlledIsDragging,
  initialIsDragging = false,
  onIsDraggingChange,
  isDragOver: controlledIsDragOver,
  initialIsDragOver = false,
  onIsDragOverChange,
  onClose,
  accept,
  maxFiles,
  pickFiles,
}: FileInputStateManagerProps) {
  const singleFile = resolveFileInputMaxFiles(maxFiles) === 1
  const onInteractionEndStable = useStableEvent(onInteractionEnd)
  const onCloseStable = useStableEvent(onClose)
  const onEventStable = useStableEvent(onEvent)
  const pickFilesRef = useUpdatingValueRef(pickFiles)
  const [nativePickerRequest, setNativePickerRequest] = useState(0)

  const [value, setValue] = useControllableState<readonly FileInputItem[]>({
    value: controlledValue,
    initialValue: initialValue ?? [],
    onValueChange,
  })
  const [isOpen, setIsOpen] = useControllableState({
    value: controlledIsOpen,
    initialValue: singleFile ? false : initialIsOpen,
    onValueChange: onIsOpenChange,
  })
  const [isDragging, setIsDragging] = useControllableState({
    value: controlledIsDragging,
    initialValue: initialIsDragging,
    onValueChange: onIsDraggingChange,
  })
  const [isDragOver, setIsDragOver] = useControllableState({
    value: controlledIsDragOver,
    initialValue: initialIsDragOver,
    onValueChange: onIsDragOverChange,
  })

  const state = useMemo<FileInputController['state']>(() => {
    if (controlledState !== undefined) return controlledState
    if (!singleFile) {
      return { value, isOpen, isDragging, isDragOver }
    }
    return {
      value,
      isOpen: false,
      isDragging: false,
      isDragOver: false,
    }
  }, [controlledState, isDragOver, isDragging, isOpen, singleFile, value])
  const stateRef = useUpdatingValueRef(state)

  const constraints = useMemo<FileInputController['constraints']>(() => ({
    interactionMode,
    accept: accept ?? [],
    maxFiles,
  }), [accept, interactionMode, maxFiles])
  const constraintsRef = useUpdatingValueRef(constraints)

  const actionsRef = useRef<FileInputController['events'] | null>(null)

  const events = useMemo<FileInputController['events']>(() => {
    const apply = (event: FileInputEvent): FileInputState => {
      const current = stateRef.current
      const next = fileInputStateTransition(current, constraintsRef.current, event)
      if (next === current) return current
      setValue((currentValue) => sameFileInputItems(currentValue, next.value) ? currentValue : next.value)
      setIsOpen(next.isOpen)
      setIsDragging(next.isDragging)
      setIsDragOver(next.isDragOver)
      onEventStable(event)
      return next
    }

    const requestAddFiles = () => {
      if (constraintsRef.current.interactionMode !== 'editable') return
      const maxFileCount = resolveFileInputMaxFiles(constraintsRef.current.maxFiles)
      if (maxFileCount !== 1 && stateRef.current.value.length >= maxFileCount) return
      const picker = pickFilesRef.current
      if (picker) {
        void picker().then((picked) => {
          if (picked == null) return
          apply({ type: 'addFiles', files: picked })
        })
        return
      }
      setNativePickerRequest((currentRequest) => currentRequest + 1)
    }

    return {
      changeValue: (nextValue) => {
        apply({ type: 'changeValue', value: nextValue })
      },
      addFiles: (files) => {
        apply({ type: 'addFiles', files })
      },
      removeFile: (fileId) => {
        apply({ type: 'removeFile', id: fileId })
      },
      setIsOpen: (open) => {
        if (constraintsRef.current.interactionMode === 'disabled') return
        apply({ type: 'setOpen', isOpen: open })
        if (!open) onCloseStable()
      },
      toggleIsOpen: () => {
        if (constraintsRef.current.interactionMode === 'disabled') return
        if (resolveFileInputMaxFiles(constraintsRef.current.maxFiles) === 1) {
          requestAddFiles()
          return
        }
        const current = stateRef.current
        const next = apply({ type: 'toggleOpen' })
        if (current.isOpen && !next.isOpen) onCloseStable()
      },
      setIsDragging: (dragging) => {
        apply({ type: 'setDragging', isDragging: dragging })
      },
      setIsDragOver: (dragOver) => {
        apply({ type: 'setDragOver', isDragOver: dragOver })
      },
      requestAddFiles,
      interactionEnd: onInteractionEndStable,
      close: onCloseStable,
    }
  }, [
    constraintsRef,
    onCloseStable,
    onEventStable,
    pickFilesRef,
    setIsDragOver,
    setIsDragging,
    setIsOpen,
    setValue,
    stateRef,
    onInteractionEndStable,
  ])

  const canAddFiles = state.value.length < resolveFileInputMaxFiles(constraints.maxFiles)

  useEffect(() => {
    if (!state.isOpen || constraints.interactionMode !== 'editable' || !canAddFiles) {
      actionsRef.current?.setIsDragging(false)
      actionsRef.current?.setIsDragOver(false)
      return
    }

    const win = SafeGlobals.window('FileInputStateManager')
    if (win == null) {
      return
    }

    let dragDepth = 0

    const onDragEnter = (event: DragEvent) => {
      if (!isFileDataTransfer(event.dataTransfer)) return
      dragDepth += 1
      actionsRef.current?.setIsDragging(true)
    }

    const onDragOver = (event: DragEvent) => {
      if (!isFileDataTransfer(event.dataTransfer)) return
      event.preventDefault()
    }

    const onDragLeave = (event: DragEvent) => {
      if (!isFileDataTransfer(event.dataTransfer)) return
      dragDepth = Math.max(0, dragDepth - 1)
      if (dragDepth === 0) {
        actionsRef.current?.setIsDragging(false)
        actionsRef.current?.setIsDragOver(false)
      }
    }

    const onDrop = () => {
      dragDepth = 0
      actionsRef.current?.setIsDragging(false)
      actionsRef.current?.setIsDragOver(false)
    }

    win.addEventListener('dragenter', onDragEnter)
    win.addEventListener('dragover', onDragOver)
    win.addEventListener('dragleave', onDragLeave)
    win.addEventListener('drop', onDrop)

    return () => {
      win.removeEventListener('dragenter', onDragEnter)
      win.removeEventListener('dragover', onDragOver)
      win.removeEventListener('dragleave', onDragLeave)
      win.removeEventListener('drop', onDrop)
    }
  }, [canAddFiles, constraints.interactionMode, state.isOpen])

  const config = useMemo<FileInputController['config']>(() => ({
    inputId: id,
    isInvalid,
    isRequired,
    nativePickerRequest,
  }), [id, isInvalid, isRequired, nativePickerRequest])

  actionsRef.current = events

  const contextValue = useMemo<FileInputController>(() => ({
    state,
    config,
    constraints,
    events,
  }), [config, constraints, events, state])

  return (
    <FileInputContext.Provider value={contextValue}>
      {children}
    </FileInputContext.Provider>
  )
}
