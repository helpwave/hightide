import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface SearchBarController extends InputController<string, {
  changeValue: (value: string) => void,
  interactionEnd: () => void,
  search: (value: string) => void,
}> {
  config: InputController<string>['config'] & {
    inputId: string,
  },
}
