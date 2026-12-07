import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface TextareaController extends InputController<string, {
  changeValue: (value: string) => void,
  interactionEnd: () => void,
  focus: () => void,
  blur: () => void,
}> {
  config: InputController<string>['config'] & {
    inputId: string,
  },
}
