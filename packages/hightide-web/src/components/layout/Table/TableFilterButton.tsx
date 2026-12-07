import { FilterIcon } from 'lucide-react'
import { Icon } from '../../visualization/Icon'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { Header } from '@tanstack/react-table'
import { flexRender } from '@tanstack/react-table'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../Visibility'
import { IconButton } from '../../interaction/IconButton'
import type { DataType } from '../../data-filter/data-types'
import { FilterValueUtils, type FilterValue } from '../../data-filter/filter-functions'
import { FilterPopUp } from '../../data-filter/interaction/FilterPopUp'

export type TableFilterButtonProps = {
  filterType: DataType,
  header: Header<unknown, unknown>,
}

export const TableFilterButton = ({
  filterType,
  header,
}: TableFilterButtonProps) => {
  const translation = useHightideTranslation()
  const column = header.column
  const columnFilterValue = column.getFilterValue() as FilterValue | undefined
  const [filterValue, setFilterValue] = useState<FilterValue | undefined>(columnFilterValue)
  const [editingFilterValue, setEditingFilterValue] = useState<FilterValue | undefined>(columnFilterValue)
  const hasFilter = !!filterValue
  const anchorRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const id = useId()
  const ids = useMemo(() => ({
    button: `table-filter-button-${id}`,
    popup: `table-filter-popup-${id}`,
    label: `table-filter-label-${id}`,
  }), [id])

  useEffect(() => {
    setFilterValue(columnFilterValue)
    setEditingFilterValue(columnFilterValue)
  }, [columnFilterValue])

  const isTagsFilter = filterType === 'multiTags' || filterType === 'singleTag'
  const hasTagsMetaData = column.columnDef.meta?.filterData?.tags?.length && column.columnDef.meta.filterData.tags.length > 0
  if (isTagsFilter && !hasTagsMetaData) {
    return null
  }

  return (
    <>
      <IconButton
        ref={anchorRef}
        id={ids.button}
        tooltip={translation(filterValue ? 'editFilter' : 'addFilter')}
        color="neutral"
        size="xs"

        onClick={() => setIsOpen(!isOpen)}

        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? ids.popup : undefined}
        aria-labelledby={ids.label}

        className="relative"
      >
        <Icon icon={FilterIcon} size="xs" />
        <Visibility isVisible={hasFilter}>
          <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
        </Visibility>
      </IconButton>
      <FilterPopUp
        ref={containerRef}
        id={ids.popup}
        isOpen={isOpen}
        options={{
          verticalAlignment: 'afterEnd',
          horizontalAlignment: 'center',
        }}
        anchor={anchorRef}

        onValueChange={setEditingFilterValue}
        onRemove={() => {
          column.setFilterValue(undefined)
          setIsOpen(false)
        }}
        onClose={() => {
          if (editingFilterValue !== undefined && FilterValueUtils.isValid(editingFilterValue)) {
            column.setFilterValue(editingFilterValue)
          } else {
            setEditingFilterValue(filterValue)
          }
          setIsOpen(false)
        }}

        className="flex-col-2 px-3 py-2 items-start"
        dataType={filterType}
        value={editingFilterValue}

        name={flexRender(column.columnDef.header, header.getContext())}

        tags={column.columnDef.meta?.filterData?.tags ?? []}
      />
    </>
  )
}