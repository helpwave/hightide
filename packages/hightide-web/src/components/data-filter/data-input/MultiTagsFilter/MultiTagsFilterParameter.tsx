import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../../../layout/Visibility'
import { MultiSelect } from '../../../data-input/selection/MultiSelect/MultiSelect'
import { operatorNeedsParameter } from '../../filter-operator'
import { useMultiTagsFilterContext } from './MultiTagsFilterContext'

export function MultiTagsFilterParameter() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useMultiTagsFilterContext()
  const { operator, parameter } = state.value
  const selectedTags = (Array.isArray(parameter.uuidValues) ? parameter.uuidValues : []) as string[]
  const needsParameterInput = operatorNeedsParameter(operator)
  const availableTags = config.tags

  if (availableTags.length === 0) {
    return null
  }

  return (
    <>
      <span className="typography-label-lg font-semibold">{translation('parameter')}</span>
      <Visibility isVisible={needsParameterInput}>
        <MultiSelect
          id={config.inputId}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          value={selectedTags}
          onValueChange={(selected: readonly string[]) => {
            if (constraints.interactionMode !== 'editable') return
            events.changeValue({
              operator,
              parameter: { ...parameter, uuidValues: selected.length > 0 ? [...selected] : undefined },
            })
          }}
          triggerProps={{ className: 'min-w-64' }}
          options={availableTags.map(({ tag, label }) => ({
            value: tag,
            label,
            visual: { content: label },
          }))}
        />
      </Visibility>
    </>
  )
}
