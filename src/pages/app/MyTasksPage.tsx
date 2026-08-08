import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { LISTS, getList } from '@/data/board'
import { isOverdue, checklistPercent } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { ListId } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import LabelPill from '@/components/pm/LabelPill'
import PriorityPill from '@/components/pm/PriorityPill'

export default function MyTasksPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('myTasks.title'))
  const cards = usePmStore((s) => s.cards)
  const projects = usePmStore((s) => s.projects)
  const currentId = usePmStore((s) => s.currentMemberId)
  const [groupBy, setGroupBy] = useState<'status' | 'due'>('status')

  const mine = useMemo(() => cards.filter((c) => c.assigneeIds.includes(currentId)), [cards, currentId])

  const byStatus = useMemo(() => {
    const map = {} as Record<ListId, typeof mine>
    for (const l of LISTS) map[l.id] = []
    for (const c of mine) (map[c.list] ??= []).push(c)
    return map
  }, [mine])

  const byDue = useMemo(() => {
    const overdue = mine.filter((c) => c.list !== 'done' && isOverdue(c.dueDate))
    const today = new Date()
    const soon = mine.filter((c) => {
      if (c.list === 'done' || !c.dueDate || isOverdue(c.dueDate)) return false
      const d = (new Date(c.dueDate).getTime() - today.getTime()) / 86400000
      return d <= 7
    })
    const later = mine.filter((c) => c.list !== 'done' && !overdue.includes(c) && !soon.includes(c))
    const done = mine.filter((c) => c.list === 'done')
    return { overdue, soon, later, done }
  }, [mine])

  function projectFor(boardId: number) {
    return projects.find((p) => p.boardId === boardId)
  }

  const Row = ({ card }: { card: (typeof mine)[number] }) => {
    const pct = checklistPercent(card)
    const proj = projectFor(card.boardId)
    return (
      <Link to={`/app/tarefa/${card.id}`} className="flex items-center gap-3 border-b border-themed px-4 py-3 transition last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: getList(card.list).color }} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-heading">{card.title}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
            {proj && (
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: proj.color }} /> {proj.name}
              </span>
            )}
            {card.labelIds.slice(0, 2).map((l) => (
              <LabelPill key={l} id={l} size="sm" />
            ))}
            {card.checklist.length > 0 && (
              <span className="inline-flex items-center gap-1"><IconBase name="list-checks" size={12} /> {pct}%</span>
            )}
          </div>
        </div>
        <PriorityPill priority={card.priority} size="sm" />
        {card.dueDate && (
          <span className={`hidden shrink-0 text-xs sm:block ${isOverdue(card.dueDate) && card.list !== 'done' ? 'text-error-500' : 'text-muted'}`}>
            {formatDate(card.dueDate, i18n.language)}
          </span>
        )}
      </Link>
    )
  }

  const Section = ({ titleKey, color, items }: { titleKey: string; color: string; items: typeof mine }) => {
    if (items.length === 0) return null
    return (
      <div className="surface-card overflow-hidden rounded-2xl border">
        <div className="flex items-center gap-2 border-b border-themed px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
          <h3 className="text-sm font-semibold text-heading">{t(titleKey)}</h3>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{items.length}</span>
        </div>
        <div>{items.map((c) => <Row key={c.id} card={c} />)}</div>
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title={t('myTasks.title')}
        subtitle={t('myTasks.subtitle')}
        action={
          <div className="inline-flex rounded-lg border border-themed p-0.5">
            {(['status', 'due'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupBy(g)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${groupBy === g ? 'bg-brand-500 text-white' : 'text-muted hover:text-body'}`}
              >
                {t(`myTasks.groupBy.${g}`)}
              </button>
            ))}
          </div>
        }
      />

      {mine.length === 0 ? (
        <EmptyState icon="check-circle" title={t('myTasks.empty')} description={t('myTasks.emptyDesc')} />
      ) : (
        <div className="space-y-5">
          {groupBy === 'status'
            ? LISTS.map((l) => <Section key={l.id} titleKey={`lists.${l.nameKey}`} color={l.color} items={byStatus[l.id] ?? []} />)
            : (
              <>
                <Section titleKey="myTasks.due.overdue" color="#f04438" items={byDue.overdue} />
                <Section titleKey="myTasks.due.soon" color="#f79009" items={byDue.soon} />
                <Section titleKey="myTasks.due.later" color="#465fff" items={byDue.later} />
                <Section titleKey="myTasks.due.done" color="#12b76a" items={byDue.done} />
              </>
            )}
        </div>
      )}
    </>
  )
}
