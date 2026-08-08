import { useTranslation } from 'react-i18next'
import { getLabel } from '@/data/board'

interface Props {
  id: string
  size?: 'sm' | 'md'
}

/** Colored pill for a card label, using the label's accent color. */
export default function LabelPill({ id, size = 'md' }: Props) {
  const { t } = useTranslation()
  const label = getLabel(id)
  if (!label) return null
  const pad = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: `${label.color}1f`, color: label.color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: label.color }} />
      {t(`labels.${label.nameKey}`)}
    </span>
  )
}
