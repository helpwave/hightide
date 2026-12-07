import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../../../layout/Visibility'
import { DateTimeInput } from '../../../data-input/dateTime/DateTimeInput'
import { operatorNeedsParameter } from '../../filter-operator'
import { useDateTimeFilterContext } from './DateTimeFilterContext'

export function DateTimeFilterParameter() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useDateTimeFilterContext()
  const { operator, parameter } = state.value
  const needsRangeInput = operator === 'between' || operator === 'notBetween'
  const needsParameterInput = operatorNeedsParameter(operator)

  const commit = (next: typeof parameter) => {
    if (constraints.interactionMode !== 'editable') return
    events.changeValue({ operator, parameter: next })
  }

  return (
    <>
      <span className="typography-label-lg font-semibold">{translation('parameter')}</span>
      <Visibility isVisible={needsRangeInput}>
        <div
          id={config.inputId}
          className="flex-col-2 gap-2"
        >
          <label className="typography-label-md">{translation('startDate')}</label>
          <DateTimeInput
            containerProps={{ className: 'min-w-64' }}
            mode="dateTime"
            interactionMode={constraints.interactionMode}
            isInvalid={config.isInvalid}
            value={parameter.dateMin ?? null}
            onValueChange={(dateValue: Date | null) => {
              commit({ ...parameter, dateMin: dateValue ?? undefined })
            }}
            allowRemove={true}
            outsideClickCloses={false}
          />
          <label className="typography-label-md">{translation('endDate')}</label>
          <DateTimeInput
            containerProps={{ className: 'min-w-64' }}
            mode="dateTime"
            interactionMode={constraints.interactionMode}
            isInvalid={config.isInvalid}
            value={parameter.dateMax ?? null}
            onValueChange={(dateValue: Date | null) => {
              commit({ ...parameter, dateMax: dateValue ?? undefined })
            }}
            allowRemove={true}
            outsideClickCloses={false}
          />
        </div>
      </Visibility>
      <Visibility isVisible={!needsRangeInput && needsParameterInput}>
        <label htmlFor={config.inputId} className="typography-label-md">{translation('date')}</label>
        <DateTimeInput
          id={config.inputId}
          containerProps={{ className: 'min-w-64' }}
          mode="dateTime"
          interactionMode={constraints.interactionMode}
          isInvalid={config.isInvalid}
          isRequired={config.isRequired}
          value={parameter.dateValue ?? null}
          onValueChange={(compareDate: Date | null) => commit({ ...parameter, dateValue: compareDate ?? undefined })}
          allowRemove={true}
          outsideClickCloses={false}
        />
      </Visibility>
    </>
  )
}
