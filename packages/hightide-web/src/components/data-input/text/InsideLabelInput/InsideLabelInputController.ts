import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface InsideLabelInputController extends InputController<string, {
  changeValue: (value: string) => void,
  focus: () => void,
  blur: () => void,
  interactionEnd: () => void,
}> {
  state: InputController<string>['state'] & {
    isFocused: boolean,
  },
  config: InputController<string>['config'] & {
    inputId: string,
    labelId: string,
  },
}
