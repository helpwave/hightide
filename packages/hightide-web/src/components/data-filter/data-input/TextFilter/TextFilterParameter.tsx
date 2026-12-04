import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../../../layout/Visibility'
import { TextInput } from '../../../data-input/text/TextInput'
import { operatorNeedsParameter } from '../../filter-operator'
import { useTextFilterContext } from './TextFilterContext'

export function TextFilterParameter() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useTextFilterContext()
  const { operator, parameter } = state.value
  const needsParameterInput = operatorNeedsParameter(operator)

  return (
    <Visibility isVisible={needsParameterInput}>
      <div className="flex-col-1">
        <label htmlFor={config.inputId} className="typography-label-md">{translation('search')}</label>
        <TextInput
          id={config.inputId}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          value={parameter.stringValue ?? ''}
          onValueChange={(searchText: string) => {
            if (constraints.interactionMode !== 'editable') return
            events.changeValue({
              operator,
              parameter: { ...parameter, stringValue: searchText },
            })
          }}
          inputProps={{
            placeholder: translation('value'),
            className: 'min-w-64',
          }}
        />
      </div>
    </Visibility>
  )
}
