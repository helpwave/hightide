import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../../../layout/Visibility'
import { NumberInput } from '../../../data-input/number/NumberInput'
import { operatorNeedsParameter } from '../../filter-operator'
import { useNumberFilterContext } from './NumberFilterContext'

export function NumberFilterParameter() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useNumberFilterContext()
  const { operator, parameter } = state.value
  const needsRangeInput = operator === 'between' || operator === 'notBetween'
  const needsParameterInput = operatorNeedsParameter(operator)

  const emit = (next: typeof parameter) => {
    if (constraints.interactionMode !== 'editable') return
    events.changeValue({ operator, parameter: next })
  }

  return (
    <>
      <Visibility isVisible={needsRangeInput}>
        <div
          id={config.inputId}
          className="flex-col-1"
        >
          <label className="typography-label-md">{translation('min')}</label>
          <NumberInput
            interactionMode={constraints.interactionMode}
            isInvalid={config.isInvalid}
            value={parameter.numberMin ?? 0}
            onValueChange={(num: number) => emit({ ...parameter, numberMin: num })}
            inputProps={{
              className: 'min-w-64',
            }}
          />
          <label className="typography-label-md">{translation('max')}</label>
          <NumberInput
            interactionMode={constraints.interactionMode}
            isInvalid={config.isInvalid}
            value={parameter.numberMax ?? 0}
            onValueChange={(num: number) => emit({ ...parameter, numberMax: num })}
            inputProps={{
              className: 'min-w-64',
            }}
          />
        </div>
      </Visibility>
      <Visibility isVisible={!needsRangeInput && needsParameterInput}>
        <NumberInput
          id={config.inputId}
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          value={parameter.numberValue ?? 0}
          onValueChange={(num: number) => emit({ ...parameter, numberValue: num })}
          inputProps={{
            className: 'min-w-64',
          }}
        />
      </Visibility>
    </>
  )
}
