import { IconButton } from '../../../interaction/IconButton'
import { useColorInputContext } from './ColorInputContext'

export function ColorInputSwatch() {
  const { state, events, config, constraints } = useColorInputContext()
  const isDisabled = constraints.interactionMode === 'disabled'

  return (
    <div className="color-input-actions">
      <IconButton
        aria-label="Choose color"
        aria-haspopup="dialog"
        aria-expanded={state.isOpen}
        aria-controls={state.isOpen ? config.popupId : undefined}
        variant="foreground"
        color="neutral"
        size="sm"
        disabled={isDisabled}
        onClick={() => {
          if (state.isOpen) events.close()
          else events.open()
        }}
      >
        <span className="color-input-swatch" data-alpha={constraints.hasAlpha ? '' : undefined}>
          <span className="color-input-swatch-fill" style={{ backgroundColor: state.value }} />
        </span>
      </IconButton>
    </div>
  )
}
