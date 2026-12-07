import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useEffect, useState } from 'react'
import { hightideLocaleDateTimeFormats } from '@helpwave/hightide-utils/utils'
import { DateTimeInput } from '../../../src/components/data-input/dateTime/DateTimeInput'
import { TimeDisplay } from '../../../src/components/visualization/TimeDisplay'
import { LocalizationContext } from '../../../src/global-contexts/localization/forward-exports'

const meta: Meta<typeof DateTimeInput> = {
  component: DateTimeInput,
}

export default meta
type Story = StoryObj<typeof meta>;

export const flexibleDateTimeInput: Story = {
  args: {
    defaultMode: 'date',
    interactionMode: 'editable',
    isInvalid: false,
    isRequired: false,
    timePrecision: 'minute',
    minuteIncrement: '5min',
    secondIncrement: '1s',
    millisecondIncrement: '100ms',
    initialValue: null,
    value: undefined,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
  render: (args) => {
    const [value, setValue] = useState<Date | null>(args.initialValue ?? null)
    useEffect(() => {
      setValue(args.value ?? args.initialValue ?? null)
    }, [args.value, args.initialValue])
    return (
      <LocalizationContext.Provider value={{
        locale: 'de-DE',
        setLocale: () => {},
        supportedLocales: {
          'de-DE': { localeName: 'Deutsch', dateTimeFormat: hightideLocaleDateTimeFormats['de-DE'] },
          'en-US': { localeName: 'English (US)', dateTimeFormat: hightideLocaleDateTimeFormats['en-US'] },
        },
        startingWeekday: 'monday',
        setStartingWeekday: () => {},
        calendarType: 'Gregorian',
        setCalendarType: () => {},
        isInitialized: true,
      }}>
        <div className="flex-col-2 w-full max-w-md">
          <DateTimeInput
            {...args}
            actions={[
              <DateTimeInput.DateModeActionButton key="mode" />,
              <DateTimeInput.ClearActionButton key="clear" />,
              <DateTimeInput.PickerPopUpActionButton key="picker" />,
            ]}
            value={value}
            onValueChange={(next) => {
              args.onValueChange?.(next)
              setValue(next)
            }}
          />
          <div className="flex-col-1 text-sm text-description">
            <pre>value = {value === null ? 'null' : value.toISOString()}</pre>
            {value && <TimeDisplay date={value} mode="date"/>}
          </div>
        </div>
      </LocalizationContext.Provider>
    )
  },
}
