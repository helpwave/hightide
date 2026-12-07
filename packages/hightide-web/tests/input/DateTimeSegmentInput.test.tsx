/**
 * @jest-environment jsdom
 */
import { useEffect, useState } from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { TestHightideProvider } from '../setup/TestHightideProvider'
import { DateTimeSegmentInput, type DateTimeSegmentInputProps } from '../../src/components/data-input/dateTime/DateTimeSegmentInput'
import { DateTimeInput, type DateTimeInputProps } from '../../src/components/data-input/dateTime/DateTimeInput'


const renderField = (props?: Partial<DateTimeSegmentInputProps>) => {
  const onValueChange = jest.fn()
  const Wrapper = () => {
    const [value, setValue] = useState<Date | null>(props?.initialValue ?? null)
    return (
      <TestHightideProvider locale="de-DE">
        <DateTimeSegmentInput
          mode="date"
          locale="de-DE"
          {...props}
          value={value}
          onValueChange={(next) => {
            onValueChange(next)
            setValue(next)
          }}
        />
      </TestHightideProvider>
    )
  }
  render(<Wrapper/>)
  return { onValueChange }
}

const typeInto = (segment: HTMLElement, digits: string) => {
  for (const digit of digits) {
    fireEvent.keyDown(segment, { key: digit })
  }
}

const segmentValue = (segment: HTMLElement) => (segment as HTMLInputElement).value

describe('DateTimeSegmentInput', () => {
  test('shows German placeholders in day month year order', () => {
    renderField()
    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['TT', 'MM', 'JJJJ'])
  })

  test('commits a typed date and keeps the display in sync', () => {
    const { onValueChange } = renderField()
    const [day, month, year] = screen.getAllByRole('spinbutton')

    typeInto(day, '15')
    typeInto(month, '06')
    typeInto(year, '2026')

    const committed = onValueChange.mock.calls.at(-1)![0] as Date
    expect([committed.getDate(), committed.getMonth(), committed.getFullYear()]).toEqual([15, 5, 2026])
    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['15', '06', '2026'])
  })

  test('moves focus between segments with the arrow keys', () => {
    renderField()
    const [day, month, year] = screen.getAllByRole('spinbutton')

    act(() => day.focus())
    fireEvent.keyDown(day, { key: 'ArrowRight' })
    expect(document?.activeElement).toBe(month)

    fireEvent.keyDown(month, { key: 'ArrowRight' })
    expect(document?.activeElement).toBe(year)
  })

  test('pads a single typed digit while the segment stays active', () => {
    renderField()
    const [day, month] = screen.getAllByRole('spinbutton')

    act(() => day.focus())
    fireEvent.keyDown(day, { key: '1' })

    expect(segmentValue(day)).toBe('01')
    expect(document?.activeElement).toBe(day)
    expect(document?.activeElement).not.toBe(month)
  })

  test('steps an empty segment to its lower bound on arrow up', () => {
    renderField()
    const [day] = screen.getAllByRole('spinbutton')

    fireEvent.keyDown(day, { key: 'ArrowUp' })

    expect(segmentValue(day)).toBe('01')
  })

  test('keeps a partial value when focus moves between segments (tab/auto-advance)', () => {
    const frames: FrameRequestCallback[] = []
    const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    try {
      renderField()
      const [day, month, year] = screen.getAllByRole('spinbutton')

      act(() => day.focus())
      typeInto(day, '01')
      fireEvent.keyDown(month, { key: 'Tab' })

      expect(document?.activeElement).toBe(year)
      act(() => frames.forEach(frame => frame(0)))

      expect(segmentValue(day)).toBe('01')
    } finally {
      raf.mockRestore()
    }
  })

  test('keeps a partial value visible after focus leaves the field', () => {
    const frames: FrameRequestCallback[] = []
    const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    try {
      renderField()
      const [day] = screen.getAllByRole('spinbutton')

      act(() => day.focus())
      typeInto(day, '01')
      act(() => (document?.activeElement as HTMLElement | null)?.blur())
      act(() => frames.forEach(frame => frame(0)))

      expect(segmentValue(screen.getAllByRole('spinbutton')[0])).toBe('01')
    } finally {
      raf.mockRestore()
    }
  })

  test('auto-advances focus to the next segment once a segment is full', () => {
    renderField()
    const [day, month] = screen.getAllByRole('spinbutton')

    act(() => day.focus())
    typeInto(day, '01')

    expect(document?.activeElement).toBe(month)
  })

  test('does not complete editing while focus moves to another segment', () => {
    const frames: FrameRequestCallback[] = []
    const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    try {
      const onEditComplete = jest.fn()
      renderField({
        onInteractionEnd: () => {
          onEditComplete()
        },
      })
      const [day, month] = screen.getAllByRole('spinbutton')

      act(() => day.focus())
      act(() => day.blur())
      frames.length = 0
      act(() => fireEvent.focusOut(day, { relatedTarget: month }))
      act(() => frames.forEach(frame => frame(0)))

      expect(onEditComplete).not.toHaveBeenCalled()
    } finally {
      raf.mockRestore()
    }
  })

  test('normalizes a shorthand year to the stored full year on blur', () => {
    const frames: FrameRequestCallback[] = []
    const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    try {
      const { onValueChange } = renderField()
      const [day, month, year] = screen.getAllByRole('spinbutton')

      act(() => day.focus())
      typeInto(day, '15')
      typeInto(month, '06')
      typeInto(year, '03')
      act(() => (document?.activeElement as HTMLElement | null)?.blur())
      act(() => frames.forEach(frame => frame(0)))

      expect(segmentValue(screen.getAllByRole('spinbutton')[2])).toBe('1903')
      expect((onValueChange.mock.calls.at(-1)![0] as Date).getFullYear()).toBe(1903)
    } finally {
      raf.mockRestore()
    }
  })

  test('keeps February 31 visible and commits it only after the segments blur', () => {
    const frames: FrameRequestCallback[] = []
    const raf = jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frames.push(callback)
      return frames.length
    })
    try {
      const { onValueChange } = renderField({ initialValue: new Date(2023, 0, 31) })
      const [day, month] = screen.getAllByRole('spinbutton')

      act(() => month.focus())
      typeInto(month, '02')

      expect([segmentValue(day), segmentValue(month)]).toEqual(['31', '02'])
      expect(onValueChange).not.toHaveBeenCalled()

      act(() => (document?.activeElement as HTMLElement | null)?.blur())
      expect(onValueChange).not.toHaveBeenCalled()
      act(() => frames.forEach(frame => frame(0)))

      expect(segmentValue(screen.getAllByRole('spinbutton')[0])).toBe('28')
      const committed = onValueChange.mock.calls.at(-1)![0] as Date
      expect([committed.getFullYear(), committed.getMonth(), committed.getDate()]).toEqual([2023, 1, 28])
    } finally {
      raf.mockRestore()
    }
  })

  test('clears the value when all segments are emptied', () => {
    const { onValueChange } = renderField({ initialValue: new Date(2026, 5, 15) })
    const [day, month, year] = screen.getAllByRole('spinbutton')

    fireEvent.keyDown(year, { key: 'Backspace' })
    fireEvent.keyDown(month, { key: 'Backspace' })
    fireEvent.keyDown(day, { key: 'Backspace' })

    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })
})

describe('DateTimeInput controlled value', () => {
  const StoryLike = ({ onValueChange }: { onValueChange: (value: Date | null) => void }) => {
    const [value, setValue] = useState<Date | null>(null)
    useEffect(() => {
      setValue(null)
    }, [])
    return (
      <TestHightideProvider locale="en-US">
        <DateTimeInput
          mode="date"
          value={value}
          onValueChange={(next) => {
            onValueChange(next)
            setValue(next)
          }}
        />
      </TestHightideProvider>
    )
  }

  test('waits for a second day digit when another digit is still valid', () => {
    const onValueChange = jest.fn()
    render(<StoryLike onValueChange={onValueChange} />)
    const [month, day, year] = screen.getAllByRole('spinbutton')

    act(() => month.focus())
    fireEvent.keyDown(month, { key: '1' })
    expect(segmentValue(month)).toBe('01')
    expect(document?.activeElement).toBe(month)

    act(() => day.focus())
    fireEvent.keyDown(day, { key: '1' })
    expect(segmentValue(day)).toBe('01')
    expect(document?.activeElement).toBe(day)

    fireEvent.keyDown(day, { key: '5' })
    expect(segmentValue(day)).toBe('15')
    expect(document?.activeElement).toBe(year)
  })

  test('does not reset the input while typing into a controlled null value', () => {
    const onValueChange = jest.fn()
    render(<StoryLike onValueChange={onValueChange} />)

    const [month, day, year] = screen.getAllByRole('spinbutton')

    act(() => month.focus())
    typeInto(month, '06')
    typeInto(day, '15')
    typeInto(year, '2026')

    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['06', '15', '2026'])
    const committed = onValueChange.mock.calls.at(-1)![0] as Date
    expect([committed.getMonth(), committed.getDate(), committed.getFullYear()]).toEqual([5, 15, 2026])
  })
})

describe('DateTimeInput hour format', () => {
  test('en-US shows the PM segment and de-DE shows hour 15', () => {
    const { unmount } = render(
      <TestHightideProvider locale="en-US">
        <DateTimeInput mode="time" initialValue={new Date(2024, 0, 1, 15, 5)} />
      </TestHightideProvider>
    )

    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['03', '05', 'PM'])
    unmount()

    render(
      <TestHightideProvider locale="de-DE">
        <DateTimeInput mode="time" initialValue={new Date(2024, 0, 1, 15, 5)} />
      </TestHightideProvider>
    )

    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['15', '05'])
  })

  test('uses the 12 hour locale default for en-US', () => {
    render(
      <TestHightideProvider locale="en-US">
        <DateTimeInput mode="time" initialValue={new Date(2024, 0, 1, 18, 30)} />
      </TestHightideProvider>
    )

    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['06', '30', 'PM'])
  })

  test('uses the 24 hour locale default for de-DE', () => {
    render(
      <TestHightideProvider locale="de-DE">
        <DateTimeInput mode="time" initialValue={new Date(2024, 0, 1, 18, 30)} />
      </TestHightideProvider>
    )

    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment))).toEqual(['18', '30'])
  })

})

describe('DateTimeInput local fields', () => {
  test('shows the local year, month, day, and time', () => {
    render(
      <TestHightideProvider locale="en-US">
        <DateTimeInput
          mode="dateTime"
          initialValue={new Date(2024, 5, 1, 2, 30)}
        />
      </TestHightideProvider>
    )

    expect(screen.getAllByRole('spinbutton').map(segment => segmentValue(segment)))
      .toEqual(['06', '01', '2024', '02', '30', 'AM'])
  })
})

describe('DateTimeInput clear button', () => {
  const renderInput = (props: { initialValue?: Date | null, actions?: DateTimeInputProps['actions'] }) => {
    const onValueChange = jest.fn()
    const Wrapper = () => {
      const [value, setValue] = useState<Date | null>(props.initialValue ?? null)
      return (
        <TestHightideProvider locale="de-DE">
          <DateTimeInput
            mode="date"
            actions={props.actions}
            value={value}
            onValueChange={(next) => {
              onValueChange(next)
              setValue(next)
            }}
          />
        </TestHightideProvider>
      )
    }
    render(<Wrapper/>)
    return { onValueChange }
  }

  const clearButton = () => screen.queryByRole('button', { name: 'Wert löschen' })

  test('appears for an optional field with a value and clears it', () => {
    const { onValueChange } = renderInput({ initialValue: new Date(2026, 5, 15) })
    const button = clearButton()
    expect(button).not.toBeNull()

    fireEvent.click(button!)

    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  test('is omitted when the actions array leaves it out', () => {
    renderInput({
      initialValue: new Date(2026, 5, 15),
      actions: [<DateTimeInput.PickerPopUpActionButton key="picker" />],
    })
    expect(clearButton()).toBeNull()
  })

  test('is hidden when there is no value', () => {
    renderInput({ initialValue: null })
    expect(clearButton()).toBeNull()
    expect(document.querySelector('.date-time-input')?.hasAttribute('data-value')).toBe(false)
  })
})
