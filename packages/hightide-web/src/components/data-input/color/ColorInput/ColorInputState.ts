import type { ColorChannels, HexColor } from './hexColor'
import { channelsToHex, clampUnit, coerceHex, expandHexInput, hexToChannels, sanitizeHexText } from './hexColor'
import type { ColorInputController } from './ColorInputController'

export type ColorInputState = ColorInputController['state']
export type ColorInputConstraints = ColorInputController['constraints']

export type ColorInputEvent =
  | { type: 'changeValue', value: HexColor }
  | { type: 'textChange', text: string }
  | { type: 'pickSaturation', saturation: number, valueLevel: number }
  | { type: 'pickHue', hue: number }
  | { type: 'pickAlpha', alphaLevel: number }
  | { type: 'sync', value: HexColor }
  | { type: 'resetAlpha' }
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'blur' }

function channelsOf(state: ColorInputState): ColorChannels {
  return {
    hue: state.hue,
    saturation: state.saturation,
    valueLevel: state.valueLevel,
    alphaLevel: state.alphaLevel,
  }
}

function applyChannels(state: ColorInputState, channels: ColorChannels, alpha: boolean): ColorInputState {
  const value = channelsToHex(channels, alpha)
  return {
    ...state,
    ...channels,
    value,
    text: value,
  }
}

function applyHex(state: ColorInputState, value: string, alpha: boolean, keepAchromaticHue: boolean): ColorInputState {
  const hex = coerceHex(value, alpha)
  const channels = hexToChannels(hex, alpha)
  const hue = keepAchromaticHue && (channels.saturation === 0 || channels.valueLevel === 0)
    ? state.hue
    : channels.hue
  return {
    ...state,
    ...channels,
    hue,
    value: hex,
    text: hex,
  }
}

function applyTextChange(state: ColorInputState, raw: string, hasAlpha: boolean): ColorInputState {
  const text = sanitizeHexText(raw, hasAlpha)
  const body = text.slice(1)
  const completeLength = hasAlpha ? 8 : 6
  if (body.length !== completeLength) return { ...state, text }
  return applyHex(state, `#${body}`, hasAlpha, true)
}

function applyCommit(state: ColorInputState, hasAlpha: boolean): ColorInputState {
  const expanded = expandHexInput(state.text, hasAlpha)
  if (!expanded) return { ...state, text: state.value }
  return applyHex(state, expanded, hasAlpha, true)
}

function applyResetAlpha(state: ColorInputState, hasAlpha: boolean): ColorInputState {
  const opaque = hasAlpha ? `${state.value.slice(0, 7)}ff` : state.value.slice(0, 7)
  if (opaque === state.value && state.text === state.value && state.alphaLevel === 1) return state
  return applyHex(state, opaque, hasAlpha, true)
}

export function colorInputStateFromHex(value: string, hasAlpha: boolean): ColorInputState {
  const hex = coerceHex(value, hasAlpha)
  const channels = hexToChannels(hex, hasAlpha)
  return {
    value: hex,
    text: hex,
    isOpen: false,
    ...channels,
  }
}

export function colorInputStateForConstraints(state: ColorInputState, hasAlpha: boolean): ColorInputState {
  const valueHasAlpha = state.value.length > 7
  if (hasAlpha === valueHasAlpha && (hasAlpha || state.alphaLevel === 1)) return state
  return applyHex(state, state.value, hasAlpha, true)
}

function isValueWrite(event: ColorInputEvent): boolean {
  return event.type !== 'open' && event.type !== 'close'
}

export function colorInputStateTransition(
  state: ColorInputState,
  constraints: ColorInputConstraints,
  event: ColorInputEvent
): ColorInputState {
  if (isValueWrite(event) && constraints.interactionMode !== 'editable') return state
  if (!isValueWrite(event) && constraints.interactionMode === 'disabled' && event.type !== 'close') return state

  const hasAlpha = constraints.hasAlpha
  switch (event.type) {
  case 'changeValue':
  case 'sync':
    return applyHex(state, event.value, hasAlpha, true)
  case 'textChange':
    return applyTextChange(state, event.text, hasAlpha)
  case 'blur':
    return applyCommit(state, hasAlpha)
  case 'pickSaturation':
    return applyChannels(state, {
      ...channelsOf(state),
      saturation: clampUnit(event.saturation),
      valueLevel: clampUnit(event.valueLevel),
    }, hasAlpha)
  case 'pickHue':
    return applyChannels(state, {
      ...channelsOf(state),
      hue: clampUnit(event.hue),
    }, hasAlpha)
  case 'pickAlpha':
    return applyChannels(state, {
      ...channelsOf(state),
      alphaLevel: clampUnit(event.alphaLevel),
    }, hasAlpha)
  case 'resetAlpha':
    return applyResetAlpha(state, hasAlpha)
  case 'open':
    return { ...state, isOpen: true }
  case 'close':
    return { ...state, isOpen: false }
  }
}
