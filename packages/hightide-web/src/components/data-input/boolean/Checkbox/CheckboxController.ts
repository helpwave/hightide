import type { InputController } from '@helpwave/hightide-utils/interfaces'

export type CheckboxSize = 'sm' | 'md' | 'lg' | null

export interface CheckboxController extends InputController<boolean, {
  changeValue: (value: boolean) => void,
  toggle: () => void,
  interactionEnd: () => void,
}> {
  config: InputController<boolean>['config'] & {
    inputId: string,
    size: CheckboxSize,
    isIndeterminate: boolean,
  },
}
