import { type ComponentRef, type Ref } from 'react'
import { ReactUtils } from '@helpwave/hightide-utils/utils'
import { useYearMonthPickerContext, YearMonthPickerContext } from './YearMonthPickerContext'
import { YearMonthPickerLayout, type YearMonthPickerLayoutProps } from './YearMonthPickerLayout'
import { YearMonthPickerMonthWheel } from './YearMonthPickerMonthWheel'
import { YearMonthPickerYearWheel } from './YearMonthPickerYearWheel'
import { YearMonthPickerStateManager, type YearMonthPickerStateManagerProps } from './YearMonthPickerStateManager'

export type YearMonthPickerProps = Omit<YearMonthPickerStateManagerProps, 'children'> & {
  start?: Date,
  end?: Date,
  layoutRef?: Ref<ComponentRef<typeof YearMonthPickerLayout>>,
  layoutProps?: YearMonthPickerLayoutProps,
}

const YearMonthPickerComponent = ({
  layoutRef,
  layoutProps,
  ...props
}: YearMonthPickerProps) => {

  return (
    <YearMonthPickerStateManager {...props}>
      <YearMonthPickerLayout
        ref={ReactUtils.assingRefsBuilder([layoutRef])}
        {...layoutProps}
      >
        <YearMonthPickerMonthWheel />
        <YearMonthPickerYearWheel />
      </YearMonthPickerLayout>
    </YearMonthPickerStateManager>
  )
}

export const YearMonthPicker = Object.assign(YearMonthPickerComponent, {
  StateManager: YearMonthPickerStateManager,
  Layout: YearMonthPickerLayout,
  MonthWheel: YearMonthPickerMonthWheel,
  YearWheel: YearMonthPickerYearWheel,
  Context: YearMonthPickerContext,
  Provider: YearMonthPickerContext.Provider,
  Consumer: YearMonthPickerContext.Consumer,
  useContext: useYearMonthPickerContext
})
