import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface TextInputController extends InputController<string, {
    changeValue: (value: string) => void,
    interactionEnd: () => void,
}> {
    config: InputController<string>['config'] & {
        inputId: string,
    },
}