import { dateTimeSegmentTypes, literalFollowingSegment, segmentIndexInLayout, type DateTimeSegmentType } from '../dateTimeSegments'
import { useDateTimeSegmentInputContext } from './DateTimeSegmentInputContext'
import { DateTimeSegmentInputSegment } from './DateTimeSegmentInputSegment'
import { DateTimeSegmentInputSeparator } from './DateTimeSegmentInputSeparator'

export function DateTimeSegmentInputSegments() {
  const { config } = useDateTimeSegmentInputContext()
  const layout = config.segmentLayout
  const items = dateTimeSegmentTypes.flatMap((type: DateTimeSegmentType) => [
    {
      key: type,
      rank: segmentIndexInLayout(layout, type),
      node: <DateTimeSegmentInputSegment key={type} type={type} />,
    },
    {
      key: `${type}-separator`,
      rank: literalFollowingSegment(layout, type)?.index ?? -1,
      node: <DateTimeSegmentInputSeparator key={`${type}-separator`} after={type} />,
    },
  ])

  return items
    .sort((left, right) => left.rank - right.rank)
    .map(item => item.node)
}
