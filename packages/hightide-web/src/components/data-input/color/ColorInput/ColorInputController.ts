import type { RefObject } from 'react'
import type { InputController } from '@helpwave/hightide-utils/interfaces'
import type { HexColor } from './hexColor'

export interface ColorInputController extends InputController<HexColor, {
  changeValue: (value: HexColor) => void,
  changeText: (text: string) => void,
  pickSaturation: (saturation: number, valueLevel: number) => void,
  pickHue: (hue: number) => void,
  pickAlpha: (alphaLevel: number) => void,
  sync: (value: HexColor) => void,
  resetAlpha: () => void,
  open: () => void,
  close: () => void,
  blur: () => void,
  interactionEnd: () => void,
  focus: () => void,
}> {
  state: InputController<HexColor>['state'] & {
    text: string,
    isOpen: boolean,
    hue: number,
    saturation: number,
    valueLevel: number,
    alphaLevel: number,
  },
  constraints: InputController<HexColor>['constraints'] & {
    hasAlpha: boolean,
  },
  config: InputController<HexColor>['config'] & {
    inputId: string,
    isCapitalized: boolean,
    popupId: string,
    anchorRef: RefObject<HTMLDivElement | null>,
  },
}
