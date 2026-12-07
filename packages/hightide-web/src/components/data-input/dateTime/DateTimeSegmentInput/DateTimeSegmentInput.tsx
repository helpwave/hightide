import { type ComponentRef, type Ref } from 'react'
import { DateTimeSegmentInputContext, useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'
import { DateTimeSegmentInputLayout, type DateTimeSegmentInputLayoutProps } from './DateTimeSegmentInputLayout'
import { DateTimeSegmentInputSegment } from './DateTimeSegmentInputSegment'
import { DateTimeSegmentInputSegments } from './DateTimeSegmentInputSegments'
import { DateTimeSegmentInputSeparator } from './DateTimeSegmentInputSeparator'
import { DateTimeSegmentInputStateManager, type DateTimeSegmentInputStateManagerProps } from './DateTimeSegmentInputStateManager'

export type DateTimeSegmentInputProps = Omit<DateTimeSegmentInputStateManagerProps, 'children'> & {
  layoutRef?: Ref<ComponentRef<typeof DateTimeSegmentInputLayout>>,
  layoutProps?: DateTimeSegmentInputLayoutProps,
}

const DateTimeSegmentInputComponent = ({
  layoutRef,
  layoutProps,
  ...props
}: DateTimeSegmentInputProps) => {
  return (
    <DateTimeSegmentInputStateManager {...props}>
      <DateTimeSegmentInputLayout ref={layoutRef} {...layoutProps}>
        <DateTimeSegmentInputSegments />
      </DateTimeSegmentInputLayout>
    </DateTimeSegmentInputStateManager>
  )
}

export const DateTimeSegmentInput = Object.assign(DateTimeSegmentInputComponent, {
  StateManager: DateTimeSegmentInputStateManager,
  Layout: DateTimeSegmentInputLayout,
  Segment: DateTimeSegmentInputSegment,
  Separator: DateTimeSegmentInputSeparator,
  Segments: DateTimeSegmentInputSegments,
  Context: DateTimeSegmentInputContext,
  Provider: DateTimeSegmentInputContext.Provider,
  Consumer: DateTimeSegmentInputContext.Consumer,
  useContext: useDateTimeSegmentInputContext
})
