import { useTranslation } from 'react-i18next'
import { LABELS } from '@/data/board'
import type { Member } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  members: Member[]
  assigneeId: number | null
  labelId: string | null
  onAssignee: (id: number | null) => void
  onLabel: (id: string | null) => void
}

export default function FilterBar({ members, assigneeId, labelId, onAssignee, onLabel }: Props) {
  const { t } = useTranslation()
  const hasFilter = assigneeId != null || labelId != null

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-sm text-muted">
        <IconBase name="filter" size={15} /> {t('board.filter')}
      </span>
      <select
        value={assigneeId ?? ''}
        onChange={(e) => onAssignee(e.target.value ? Number(e.target.value) : null)}
        className="focus-ring h-9 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
      >
        <option value="">{t('board.allAssignees')}</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.name}
          </option>
        ))}
      </select>
      <select
        value={labelId ?? ''}
        onChange={(e) => onLabel(e.target.value || null)}
        className="focus-ring h-9 rounded-lg border border-themed bg-transparent px-3 text-sm text-body"
      >
        <option value="">{t('board.allLabels')}</option>
        {LABELS.map((l) => (
          <option key={l.id} value={l.id}>
            {t(`labels.${l.nameKey}`)}
          </option>
        ))}
      </select>
      {hasFilter && (
        <button
          type="button"
          onClick={() => {
            onAssignee(null)
            onLabel(null)
          }}
          className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted hover:text-error-500"
        >
          <IconBase name="x" size={14} /> {t('board.clearFilters')}
        </button>
      )}
    </div>
  )
}
