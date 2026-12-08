import { ExpandableContent } from './ExpandableContent'
import { ExpandableContentPanel } from './ExpandableContentPanel'
import { ExpandableContext } from './ExpandableContext'
import { ExpandableRoot } from './ExpandableRoot'
import { ExpandableTrigger } from './ExpandableTrigger'

export const Expandable = {
  Root: ExpandableRoot,
  Trigger: ExpandableTrigger,
  Content: ExpandableContent,
  ContentPanel: ExpandableContentPanel,
  Context: ExpandableContext,
  Consumer: ExpandableContext.Consumer,
}
