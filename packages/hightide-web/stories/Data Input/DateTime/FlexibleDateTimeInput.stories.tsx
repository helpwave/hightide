import type { Meta, StoryObj } from '@storybook/react-vite'
import { action } from 'storybook/actions'
import { useEffect, useState } from 'react'
import { DateTimeInput } from '../../../src/components/data-input/dateTime/DateTimeInput'
import { TimeDisplay } from '../../../src/components/visualization/TimeDisplay'
import { LocalizationContext } from '../../../src/global-contexts/localization/forward-exports'

const timeZones = ['', 'UTC', 'America/New_York', 'Europe/Berlin', 'Asia/Tokyo', 'Pacific/Kiritimati']

const meta: Meta<typeof DateTimeInput> = {
  component: DateTimeInput,
  argTypes: {
    timeZone: {
      control: 'select',
      options: timeZones,
      description: 'Display and edit the value in this IANA time zone. Empty uses the local zone.',
    },
  },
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
    is24HourFormat: true,
    timeZone: '',
    initialValue: null,
    value: undefined,
    onValueChange: action('onValueChange'),
    onInteractionEnd: action('onInteractionEnd'),
  },
  render: ({ is24HourFormat, timeZone, ...args }) => {
    const [value, setValue] = useState<Date | null>(args.initialValue ?? null)
    useEffect(() => {
      setValue(args.value ?? args.initialValue ?? null)
    }, [args.value, args.initialValue])
    return (
      <LocalizationContext.Provider value={{
        locale: 'de-DE',
        setLocale: () => {},
        supportedLocales: {
          'de-DE': { localeName: 'Deutsch' },
          'en-US': { localeName: 'English (US)' },
        },
        is24HourFormat,
        setIs24HourFormat: () => {},
        timeZone: timeZone || undefined,
        setTimeZone: () => {},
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
            {value && timeZone && (
              <pre>
                {`in ${timeZone} = ${new Intl.DateTimeFormat('de-DE', {
                  timeZone,
                  dateStyle: 'short',
                  timeStyle: 'medium',
                }).format(value)}`}
              </pre>
            )}
            {value && <TimeDisplay date={value} mode="date"/>}
          </div>
        </div>
      </LocalizationContext.Provider>
    )
  },
}
