import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface NumberInputController extends InputController<number, {
  changeValue: (value: number) => void,
  interactionEnd: () => void,
}> {
  constraints: InputController<number>['constraints'] & {
    minimum?: number,
    maximum?: number,
  },
  config: InputController<number>['config'] & {
    inputId: string,
    approximateMaxCharacters: number,
    formatDisplayedValue?: (value: number) => string,
    parseDisplayedValue?: (rawValue: string) => number | undefined,
  },
}
