import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { FileText, Plus, X } from 'lucide-react'
import clsx from 'clsx'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Modal } from '../../../layout/Modal/Modal'
import { Button } from '../../../interaction/Button'
import { Icon } from '../../../visualization/Icon'
import { IconButton } from '../../../interaction/IconButton'
import { useFileInputController } from './FileInputContext'
import {
  createFileInputItemsFromFileList,
  formatFileInputAccept,
  isFileDataTransfer,
  resolveFileInputMaxFiles
} from './fileInputItem'

export type FileInputMenuProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  children?: ReactNode,
}

export const FileInputMenu = ({
  children,
  className,
  ...props
}: FileInputMenuProps) => {
  const translation = useHightideTranslation()
  const { state, events, constraints } = useFileInputController()
  const canEdit = constraints.interactionMode === 'editable'
  const maxFileCount = resolveFileInputMaxFiles(constraints.maxFiles)
  const canAddFiles = state.value.length < maxFileCount
  const allowedFileTypes = formatFileInputAccept(constraints.accept)

  return (
    <Modal
      isOpen={state.isOpen && maxFileCount > 1}
      onIsOpenChange={(open) => {
        if (!open) events.setIsOpen(false)
      }}
      titleElement={translation('selectFiles')}
      description={translation('dropFilesHere')}
      panelProps={{
        ...props,
        'className': clsx('file-input-menu', className),
        'data-file-drag': state.isDragging ? '' : undefined,
        'data-drag-over': state.isDragOver ? '' : undefined,
        'onDragEnter': (event) => {
          event.preventDefault()
          if (canEdit && canAddFiles && isFileDataTransfer(event.dataTransfer)) {
            events.setIsDragOver(true)
          }
          props.onDragEnter?.(event)
        },
        'onDragOver': (event) => {
          event.preventDefault()
          props.onDragOver?.(event)
        },
        'onDragLeave': (event) => {
          event.preventDefault()
          const nextTarget = event.relatedTarget
          if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) {
            props.onDragLeave?.(event)
            return
          }
          events.setIsDragOver(false)
          props.onDragLeave?.(event)
        },
        'onDrop': (event) => {
          event.preventDefault()
          events.setIsDragOver(false)
          events.setIsDragging(false)
          if (canEdit && canAddFiles) {
            events.addFiles(createFileInputItemsFromFileList(event.dataTransfer.files))
          }
          props.onDrop?.(event)
        },
      }}
    >
      {(constraints.maxFiles != null || allowedFileTypes != null) && (
        <div className="file-input-menu-meta">
          {constraints.maxFiles != null && (
            <span className="file-input-menu-meta-text">
              {translation('maximumNumberOfFiles', { count: constraints.maxFiles })}
            </span>
          )}
          {allowedFileTypes != null && (
            <span className="file-input-menu-meta-text">
              {translation('allowedFileTypes', { types: allowedFileTypes })}
            </span>
          )}
        </div>
      )}
      <div className="file-input-menu-list">
        {state.value.map((file) => (
          <div key={file.id} className="file-input-menu-row">
            <Icon icon={FileText} aria-hidden={true} />
            <span className="file-input-menu-title">{file.name}</span>
            {canEdit && (
              <IconButton
                tooltip={translation('remove')}
                size="sm"
                color="negative"
                variant="foreground"
                onClick={() => events.removeFile(file.id)}
                icon={X}
              />
            )}
          </div>
        ))}
      </div>
      {canEdit && (
        <Button
          color="primary"
          variant="tonal"
          disabled={!canAddFiles}
          onClick={() => events.requestAddFiles()}
          leading={Plus}
        >
          {translation('addFile')}
        </Button>
      )}
      {children}
    </Modal>
  )
}
