import { literalFollowingSegment, type DateTimeSegmentType } from '../dateTimeSegments'
import { useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'

export type DateTimeSegmentInputSeparatorProps = {
  after: DateTimeSegmentType,
}

export function DateTimeSegmentInputSeparator({ after }: DateTimeSegmentInputSeparatorProps) {
  const { config } = useDateTimeSegmentInputContext()
  const literal = literalFollowingSegment(config.segmentLayout, after)
  if (!literal) return null

  return (
    <span aria-hidden={true} className="date-time-separator">
      {literal.text}
    </span>
  )
}
