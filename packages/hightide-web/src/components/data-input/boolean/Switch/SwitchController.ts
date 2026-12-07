import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface SwitchController extends InputController<boolean, {
  changeValue: (value: boolean) => void,
  toggle: () => void,
  interactionEnd: () => void,
}> {
  config: InputController<boolean>['config'] & {
    inputId: string,
  },
}
