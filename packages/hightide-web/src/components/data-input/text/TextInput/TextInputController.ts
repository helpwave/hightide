import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface TextInputController extends InputController<string> {
    config: InputController<string>['config'] & {
        inputId: string,
    },
}