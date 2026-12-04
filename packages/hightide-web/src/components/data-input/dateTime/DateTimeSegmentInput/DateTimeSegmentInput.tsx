import { type ComponentRef, type Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { DateTimeSegmentInputContext, useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'
import { DateTimeSegmentInputLayout, type DateTimeSegmentInputLayoutProps } from './DateTimeSegmentInputLayout'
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
      <DateTimeSegmentInputLayout
        {...layoutProps}
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
      />
    </DateTimeSegmentInputStateManager>
  )
}

export const DateTimeSegmentInput = Object.assign(DateTimeSegmentInputComponent, {
  StateManager: DateTimeSegmentInputStateManager,
  Layout: DateTimeSegmentInputLayout,
  Context: DateTimeSegmentInputContext,
  Provider: DateTimeSegmentInputContext.Provider,
  Consumer: DateTimeSegmentInputContext.Consumer,
  useContext: useDateTimeSegmentInputContext
})
