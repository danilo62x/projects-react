import { useTranslation } from 'react-i18next'
import type { Card } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import { checklistPercent, isOverdue, membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import Avatar, { AvatarGroup } from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import LabelPill from './LabelPill'
import PriorityPill from './PriorityPill'

interface Props {
  card: Card
  dragging?: boolean
  onDragStart: (e: React.DragEvent, cardId: number) => void
  onDragEnd: () => void
  onClick?: () => void
}

/**
 * Draggable Kanban task card. Uses the native HTML5 drag API: `draggable` +
 * onDragStart (sets the moving card id) / onDragEnd (clears it). Reordering and
 * cross-column moves are handled by the parent column's drop zones.
 */
export default function TaskCard({ card, dragging, onDragStart, onDragEnd, onClick }: Props) {
  const { t, i18n } = useTranslation()
  const members = usePmStore((s) => s.members)
  const assignees = membersByIds(members, card.assigneeIds)
  const pct = checklistPercent(card)
  const overdue = isOverdue(card.dueDate) && card.list !== 'done'
  const checkDone = card.checklist.filter((i) => i.done).length

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, card.id)}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className={`surface-card cursor-grab rounded-xl border p-3 shadow-theme-xs transition active:cursor-grabbing hover:shadow-theme-md ${
        dragging ? 'opacity-40' : ''
      }`}
    >
      {card.labelIds.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {card.labelIds.map((id) => (
            <LabelPill key={id} id={id} size="sm" />
          ))}
        </div>
      )}

      <p className="text-sm font-medium text-heading">{card.title}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
        <PriorityPill priority={card.priority} size="sm" />
        {card.dueDate && (
          <span className={`inline-flex items-center gap-1 ${overdue ? 'text-error-500' : ''}`}>
            <IconBase name="calendar" size={13} />
            {formatDate(card.dueDate, i18n.language)}
          </span>
        )}
        {card.checklist.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <IconBase name="list-checks" size={13} />
            {checkDone}/{card.checklist.length}
          </span>
        )}
        {card.comments.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <IconBase name="message-square" size={13} />
            {card.comments.length}
          </span>
        )}
        {card.attachments.length > 0 && (
          <span className="inline-flex items-center gap-1">
            <IconBase name="paperclip" size={13} />
            {card.attachments.length}
          </span>
        )}
      </div>

      {card.checklist.length > 0 && pct > 0 && (
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div className="h-1.5 rounded-full bg-success-500" style={{ width: `${pct}%` }} />
        </div>
      )}

      {assignees.length > 0 && (
        <div className="mt-3 flex items-center justify-end border-t border-themed pt-2.5">
          <AvatarGroup size="xs" extra={assignees.length > 3 ? assignees.length - 3 : undefined}>
            {assignees.slice(0, 3).map((m) => (
              <Avatar key={m.id} src={m.avatar} name={m.name} size="xs" />
            ))}
          </AvatarGroup>
        </div>
      )}
      <span className="sr-only">{t('board.dragHint')}</span>
    </div>
  )
}
