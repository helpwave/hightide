import type { CSSProperties, PointerEvent } from 'react'
import { PopUp } from '../../../layout/PopUp/PopUp'
import { pointerRatio, saturatedHueHex } from './hexColor'
import { useColorInputContext } from './ColorInputContext'

function pickPlane(
  event: PointerEvent<HTMLDivElement>,
  onPick: (saturation: number, valueLevel: number) => void
) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.setPointerCapture(event.pointerId)
  onPick(
    pointerRatio(event.clientX, rect.left, rect.width),
    1 - pointerRatio(event.clientY, rect.top, rect.height)
  )
}

function pickSlider(event: PointerEvent<HTMLDivElement>, onPick: (unit: number) => void) {
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.setPointerCapture(event.pointerId)
  onPick(pointerRatio(event.clientX, rect.left, rect.width))
}

export function ColorInputDialog() {
  const { state, events, config, constraints } = useColorInputContext()
  const hueColor = saturatedHueHex(state.hue)
  const opaque = state.value.slice(0, 7)

  return (
    <PopUp.Panel
      id={config.popupId}
      isOpen={state.isOpen}
      anchor={config.anchorRef}
      options={{
        verticalAlignment: 'afterEnd',
        horizontalAlignment: 'center',
        gap: 4,
      }}
      outsideClickOptions={{ refs: [config.anchorRef] }}
      onClose={() => events.close()}
      role="dialog"
      aria-label="Choose color"
      className="color-input-dialog"
    >
      <div
        className="color-input-plane"
        style={{
          backgroundImage: `linear-gradient(to top, #000000, transparent), linear-gradient(to right, #ffffff, ${hueColor})`,
        }}
        onPointerDown={(event) => pickPlane(event, (saturation, valueLevel) => {
          events.pickSaturation(saturation, valueLevel)
        })}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          pickPlane(event, (saturation, valueLevel) => {
            events.pickSaturation(saturation, valueLevel)
          })
        }}
      >
        <span
          className="color-input-marker"
          style={{
            left: `${state.saturation * 100}%`,
            top: `${(1 - state.valueLevel) * 100}%`,
          }}
        />
      </div>
      <div
        className="color-input-slider color-input-hue"
        onPointerDown={(event) => pickSlider(event, (hue) => events.pickHue(hue))}
        onPointerMove={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
          pickSlider(event, (hue) => events.pickHue(hue))
        }}
      >
        <span className="color-input-marker" style={{ left: `${state.hue * 100}%` }} />
      </div>
      {constraints.hasAlpha && (
        <div
          className="color-input-slider color-input-alpha"
          style={{ '--color-input-opaque': opaque } as CSSProperties}
          onPointerDown={(event) => pickSlider(event, (alphaLevel) => events.pickAlpha(alphaLevel))}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
            pickSlider(event, (alphaLevel) => events.pickAlpha(alphaLevel))
          }}
        >
          <span className="color-input-marker" style={{ left: `${state.alphaLevel * 100}%` }} />
        </div>
      )}
    </PopUp.Panel>
  )
}
