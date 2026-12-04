import type { InputController } from '@helpwave/hightide-utils/interfaces'

export interface ChatMessageComposerControllerEvents {
  changeValue: (value: string) => void,
  send: () => void,
  interactionEnd: () => void,
}

export interface ChatMessageComposerController extends
  InputController<string, ChatMessageComposerControllerEvents> {
  config: InputController<string>['config'] & {
    inputId: string,
  },
}
