import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../../../layout/Visibility'
import { MultiSelect } from '../../../data-input/selection/MultiSelect/MultiSelect'
import { Select } from '../../../data-input/selection/Select/Select'
import { operatorNeedsParameter } from '../../filter-operator'
import { useSingleTagFilterContext } from './SingleTagFilterContext'

export function SingleTagFilterParameter() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useSingleTagFilterContext()
  const { operator, parameter } = state.value
  const selectedTagsMulti = (Array.isArray(parameter.uuidValues) ? parameter.uuidValues : []) as string[]
  const selectedTagSingle = parameter.uuidValue != null ? String(parameter.uuidValue) : undefined
  const needsParameterInput = operatorNeedsParameter(operator)
  const needsMultiSelect = operator === 'contains' || operator === 'notContains'
  const availableTags = config.tags

  if (availableTags.length === 0) {
    return null
  }

  const changeValue = (next: typeof parameter) => {
    if (constraints.interactionMode !== 'editable') return
    events.changeValue({ operator, parameter: next })
  }

  return (
    <>
      <span className="typography-label-lg font-semibold">{translation('parameter')}</span>
      <Visibility isVisible={needsParameterInput && needsMultiSelect}>
        <MultiSelect
          id={config.inputId}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          value={selectedTagsMulti}
          onValueChange={(selected: readonly string[]) => {
            changeValue({ ...parameter, uuidValues: selected.length > 0 ? [...selected] : undefined })
          }}
          triggerProps={{ className: 'min-w-64' }}
          options={availableTags.map(({ tag, label }) => ({
            value: tag,
            label,
          }))}
        />
      </Visibility>
      <Visibility isVisible={needsParameterInput && !needsMultiSelect}>
        <Select
          id={config.inputId}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          value={selectedTagSingle}
          onValueChange={(selectedTag: string | null) => {
            if (selectedTag == null) return
            changeValue({ ...parameter, uuidValue: selectedTag })
          }}
          triggerProps={{ className: 'min-w-64' }}
          options={availableTags.map(({ tag, label }) => ({
            value: tag,
            label,
          }))}
        />
      </Visibility>
    </>
  )
}
