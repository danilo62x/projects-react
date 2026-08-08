import { useTranslation } from 'react-i18next'
import { getPriority } from '@/data/board'
import type { Priority } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  priority: Priority
  size?: 'sm' | 'md'
  iconOnly?: boolean
}

const ICON: Record<Priority, string> = {
  low: 'arrow-down',
  medium: 'minus',
  high: 'arrow-up',
  urgent: 'flag',
}

/** Pill showing a task priority with an arrow/flag glyph and accent color. */
export default function PriorityPill({ priority, size = 'md', iconOnly = false }: Props) {
  const { t } = useTranslation()
  const p = getPriority(priority)
  if (iconOnly) {
    return (
      <span title={t(`priorities.${p.nameKey}`)} style={{ color: p.color }} className="inline-flex">
        <IconBase name={ICON[priority]} size={size === 'sm' ? 14 : 16} strokeWidth={2.4} />
      </span>
    )
  }
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: `${p.color}1f`, color: p.color }}
    >
      <IconBase name={ICON[priority]} size={size === 'sm' ? 11 : 13} strokeWidth={2.4} />
      {t(`priorities.${p.nameKey}`)}
    </span>
  )
}
