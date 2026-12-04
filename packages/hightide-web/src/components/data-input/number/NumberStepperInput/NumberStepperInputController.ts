import type { StepperLoopEvent } from '@helpwave/hightide-utils/hooks'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { DirectionNumber } from '@helpwave/hightide-utils/utils'

export type NumberStepperInputScrollInputMethod = 'button' | 'keyboard'

export interface NumberStepperInputController extends InputController<number, {
  changeValue: (value: number) => void,
  startScroll: (inputType: NumberStepperInputScrollInputMethod, direction: DirectionNumber) => void,
  stopScroll: (inputType: NumberStepperInputScrollInputMethod, direction: DirectionNumber) => void,
  interactionEnd: () => void,
  looped: (event: StepperLoopEvent) => void,
}> {
  constraints: InputController<number>['constraints'] & {
    minimum?: number,
    maximum?: number,
    stepSize: number,
    isLooping: boolean,
  },
  config: InputController<number>['config'] & {
    inputId: string,
  },
}
