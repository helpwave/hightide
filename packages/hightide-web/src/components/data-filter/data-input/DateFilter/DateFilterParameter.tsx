import { ArrowDownUp } from 'lucide-react'
import { useHightideTranslation } from '@helpwave/hightide-utils/context/translation'
import { Visibility } from '../../../layout/Visibility'
import { DateTimeInput } from '../../../data-input/dateTime/DateTimeInput'
import { IconButton } from '../../../interaction/IconButton'
import { operatorNeedsParameter } from '../../filter-operator'
import { isDateRangeInverted } from '../../filter-functions'
import { useDateFilterContext } from './DateFilterContext'

export function DateFilterParameter() {
  const translation = useHightideTranslation()
  const { state, events, config, constraints } = useDateFilterContext()
  const { operator, parameter } = state.value
  const needsRangeInput = operator === 'between' || operator === 'notBetween'
  const needsParameterInput = operatorNeedsParameter(operator)
  const isRangeInverted = isDateRangeInverted(parameter)
  const canEdit = constraints.interactionMode === 'editable'

  const commit = (next: typeof parameter) => {
    if (!canEdit) return
    events.changeValue({ operator, parameter: next })
  }

  return (
    <>
      <Visibility isVisible={needsRangeInput}>
        <div
          id={config.inputId}
          className="flex-col-1"
        >
          <label className="typography-label-md">{translation('startDate')}</label>
          <DateTimeInput
            containerProps={{ className: 'min-w-64' }}
            mode="date"
            interactionMode={constraints.interactionMode}
            isInvalid={config.isInvalid || isRangeInverted}
            value={parameter.dateMin ?? null}
            onValueChange={(dateValue: Date | null) => {
              commit({ ...parameter, dateMin: dateValue ?? undefined })
            }}
            allowRemove={true}
            outsideClickCloses={false}
          />
          <div className="flex-row-0 justify-center">
            <IconButton
              tooltip={translation('swapDates')}
              onClick={() => commit({
                ...parameter,
                dateMin: parameter.dateMax,
                dateMax: parameter.dateMin,
              })}
              color="neutral"
              variant="foreground"
              size="sm"
              icon={ArrowDownUp}
              disabled={!canEdit}
            />
          </div>
          <label className="typography-label-md">{translation('endDate')}</label>
          <DateTimeInput
            containerProps={{ className: 'min-w-64' }}
            mode="date"
            interactionMode={constraints.interactionMode}
            isInvalid={config.isInvalid || isRangeInverted}
            value={parameter.dateMax ?? null}
            onValueChange={(dateValue: Date | null) => {
              commit({ ...parameter, dateMax: dateValue ?? undefined })
            }}
            allowRemove={true}
            outsideClickCloses={false}
          />
          <Visibility isVisible={isRangeInverted}>
            <span className="typography-label-md text-negative">{translation('filterWillNotBeSaved')}</span>
          </Visibility>
        </div>
      </Visibility>
      <Visibility isVisible={!needsRangeInput && needsParameterInput}>
        <label htmlFor={config.inputId} className="typography-label-md">{translation('date')}</label>
        <DateTimeInput
          id={config.inputId}
          containerProps={{ className: 'min-w-64' }}
          mode="date"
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
