import type {
  InputState,
  InputStateManagerProps
} from '@helpwave/hightide-utils/interfaces'

export type DOMInputStateManagerProps<
  T extends InputState<unknown>,
  E
> = InputStateManagerProps<T, E> & {
  id?: string,
}
