import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface ToggleableInputController extends InputController<string, {
  changeValue: (value: string) => void,
  startEditing: () => void,
  stopEditing: () => void,
  interactionEnd: () => void,
}> {
  state: InputController<string>['state'] & {
    isEditing: boolean,
  },
  config: InputController<string>['config'] & {
    inputId: string,
  },
}
