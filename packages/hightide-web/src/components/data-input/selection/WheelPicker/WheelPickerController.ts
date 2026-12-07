import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { SelectionOptionData } from '../option'

export type WheelPickerLoopEvent<T> = {
  value: T,
  direction: 1 | -1,
  loopedAround: 'start' | 'end',
}

export interface WheelPickerController<T> extends InputController<T | null, {
  changeValue: (value: T | null) => void,
  stepBy: (steps: number) => void,
  moveSelection: (direction: 'start' | 'end') => void,
  selectValue: (value: T) => void,
  interactionEnd: () => void,
  loop: (event: WheelPickerLoopEvent<T>) => void,
}> {
  constraints: InputController<T | null>['constraints'] & {
    isLooping: boolean,
  },
  config: InputController<T | null>['config'] & {
    inputId: string,
    visibleRows: number,
    options: readonly SelectionOptionData<T>[],
    optionElementsRef: RefObject<Record<string, HTMLElement | null>>,
    itemsRef: RefObject<HTMLDivElement | null>,
    isPreview: boolean,
  },
}
