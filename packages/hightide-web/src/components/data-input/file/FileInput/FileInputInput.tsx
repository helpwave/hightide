import type { ComponentPropsWithoutRef } from 'react'
import { forwardRef, useEffect, useRef } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useFileInputController } from './FileInputContext'
import { createFileInputItemsFromFileList, normalizeFileInputAccept, resolveFileInputMaxFiles } from './fileInputItem'

export type FileInputInputProps = Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'accept' | 'multiple' | 'disabled' | 'hidden' | 'onChange'>

export const FileInputInput = forwardRef<HTMLInputElement, FileInputInputProps>(function FileInputInput(
  props,
  forwardedRef
) {
  const { state, events, config, constraints } = useFileInputController()
  const inputRef = useRef<HTMLInputElement>(null)
  const seenPickerRequestRef = useRef(config.nativePickerRequest)
  const maxFileCount = resolveFileInputMaxFiles(constraints.maxFiles)
  const isSingleFile = maxFileCount === 1
  const remainingFileSlots = Math.max(maxFileCount - state.value.length, 0)
  const isDisabled = constraints.interactionMode === 'disabled'
  const isReadOnly = constraints.interactionMode === 'readonly'

  useEffect(() => {
    if (config.nativePickerRequest === seenPickerRequestRef.current) {
      return
    }
    seenPickerRequestRef.current = config.nativePickerRequest
    inputRef.current?.click()
  }, [config.nativePickerRequest])

  return (
    <input
      {...props}
      ref={ReactUtils.assingRefsBuilder([forwardedRef, inputRef])}
      type="file"
      accept={normalizeFileInputAccept(constraints.accept).join(',') || undefined}
      multiple={remainingFileSlots > 1}
      hidden={true}
      tabIndex={-1}
      disabled={isDisabled || isReadOnly || (!isSingleFile && remainingFileSlots === 0)}
      onChange={(event) => {
        events.addFiles(createFileInputItemsFromFileList(event.target.files))
        event.target.value = ''
      }}
    />
  )
})
