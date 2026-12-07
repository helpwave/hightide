import clsx from 'clsx'
import type React from 'react'
import type { ComponentPropsWithoutRef, ForwardedRef, ReactNode } from 'react'
import { forwardRef } from 'react'
import { FileText, Pencil, Plus } from 'lucide-react'
import { Icon } from '../../../visualization/Icon'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useFileInputController } from './FileInputContext'
import { resolveFileInputMaxFiles, splitVisibleFileInputItems } from './fileInputItem'

export interface FileInputTriggerProps extends ComponentPropsWithoutRef<'div'> {
  placeholder?: ReactNode,
  maxVisualFiles?: number,
}

type FileInputTriggerComponent = (
  props: FileInputTriggerProps & {
    ref?: React.ForwardedRef<HTMLDivElement>,
  }
) => React.ReactElement | null

const FileInputTriggerImpl = forwardRef<HTMLDivElement, FileInputTriggerProps>(function FileInputTrigger(
  {
    placeholder,
    maxVisualFiles,
    ...props
  },
  ref: ForwardedRef<HTMLDivElement>
) {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useFileInputController()
  const disabled = constraints.interactionMode === 'disabled'
  const readOnly = constraints.interactionMode === 'readonly'
  const invalid = config.isInvalid
  const hasFiles = state.value.length > 0
  const { visible, hiddenCount } = splitVisibleFileInputItems(state.value, maxVisualFiles)
  const canOpen = !disabled
  const maxFileCount = resolveFileInputMaxFiles(constraints.maxFiles)
  const resolvedPlaceholder = placeholder ?? translation('noFilesSelected')

  return (
    <div
      {...props}
      ref={ReactUtils.assingRefsBuilder([ref])}
      id={config.inputId ?? props.id}
      onClick={(event) => {
        if (!canOpen) return
        props.onClick?.(event)
        events.toggleIsOpen()
      }}
      onKeyDown={(event) => {
        props.onKeyDown?.(event)
        if (!canOpen) return
        if (event.key === 'Enter' || event.key === ' ') {
          events.toggleIsOpen()
          event.preventDefault()
        }
      }}
      className={clsx('file-input-trigger input-element', props.className)}
      data-value={hasFiles ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      data-readonly={readOnly ? '' : undefined}
      data-invalid={invalid ? '' : undefined}
      tabIndex={disabled ? -1 : 0}
      role="button"
      aria-invalid={invalid}
      aria-disabled={disabled}
      aria-readonly={readOnly}
      aria-haspopup={maxFileCount > 1 ? 'dialog' : undefined}
      aria-expanded={maxFileCount > 1 ? state.isOpen : undefined}>
      <div className="file-input-files">
        {hasFiles ? (
          <>
            {visible.map((file) => (
              <div key={file.id} className="file-input-file-row">
                <Icon icon={FileText} aria-hidden={true} />
                <span className="file-input-file-name">{file.name}</span>
              </div>
            ))}
            {hiddenCount > 0 && (
              <span className="file-input-more-files">
                {translation('nMoreFiles', { count: hiddenCount })}
              </span>
            )}
          </>
        ) : resolvedPlaceholder}
      </div>
      <Icon icon={hasFiles ? Pencil : Plus} aria-hidden={true} />
    </div>
  )
})

export const FileInputTrigger = FileInputTriggerImpl as FileInputTriggerComponent
