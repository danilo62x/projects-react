import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { LABELS, LISTS, PRIORITIES, getList } from '@/data/board'
import { membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import type { Card } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import LabelPill from '@/components/pm/LabelPill'
import Checklist from '@/components/pm/Checklist'
import CommentList from '@/components/pm/CommentList'

const ATTACH_ICON: Record<string, string> = { image: 'image', pdf: 'file-text', doc: 'file-text', sheet: 'file-text', link: 'link' }

export default function TaskDetailPage() {
  const { t, i18n } = useTranslation()
  const { id } = useParams()
  const navigate = useNavigate()
  const cards = usePmStore((s) => s.cards)
  const members = usePmStore((s) => s.members)
  const projects = usePmStore((s) => s.projects)
  const updateCard = usePmStore((s) => s.updateCard)
  const moveCard = usePmStore((s) => s.moveCard)
  const removeCard = usePmStore((s) => s.removeCard)

  const card = cards.find((c) => c.id === Number(id)) ?? null
  usePageTitle(card ? card.title : t('task.title'))

  if (!card) {
    return (
      <EmptyState
        icon="file-text"
        title={t('task.notFound')}
        action={
          <Link to="/app/projetos" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {t('board.backToProjects')}
          </Link>
        }
      />
    )
  }

  const project = projects.find((p) => p.boardId === card.boardId)
  const assignees = membersByIds(members, card.assigneeIds)

  function toggleLabel(labelId: string) {
    const has = card!.labelIds.includes(labelId)
    updateCard(card!.id, { labelIds: has ? card!.labelIds.filter((l) => l !== labelId) : [...card!.labelIds, labelId] })
  }
  function toggleAssignee(memberId: number) {
    const has = card!.assigneeIds.includes(memberId)
    updateCard(card!.id, { assigneeIds: has ? card!.assigneeIds.filter((a) => a !== memberId) : [...card!.assigneeIds, memberId] })
  }

  return (
    <>
      <PageHeader
        title={card.title}
        crumbs={[
          { label: t('appNav.projects'), href: '/app/projetos', icon: 'folder' },
          ...(project ? [{ label: project.name, href: `/app/quadro/${project.id}` }] : []),
          { label: card.title },
        ]}
        action={
          project && (
            <Link to={`/app/quadro/${project.id}`} className="flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              <IconBase name="columns" size={16} /> {t('task.openBoard')}
            </Link>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="surface-card space-y-6 rounded-2xl border p-6">
          {card.labelIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {card.labelIds.map((lid) => (
                <LabelPill key={lid} id={lid} />
              ))}
            </div>
          )}

          <div>
            <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="file-text" size={16} /> {t('task.description')}
            </h4>
            <textarea
              defaultValue={card.description}
              onBlur={(e) => updateCard(card.id, { description: e.target.value })}
              rows={4}
              placeholder={t('task.descriptionPlaceholder')}
              className="focus-ring w-full resize-none rounded-lg border border-themed bg-transparent p-3 text-sm text-body placeholder:text-muted"
            />
          </div>

          <div>
            <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="list-checks" size={16} /> {t('task.checklist')}
            </h4>
            <Checklist cardId={card.id} items={card.checklist} />
          </div>

          {card.attachments.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-heading">
                <IconBase name="paperclip" size={16} /> {t('task.attachments')}
              </h4>
              <ul className="space-y-2">
                {card.attachments.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 rounded-lg border border-themed p-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                      <IconBase name={ATTACH_ICON[a.kind] ?? 'file-text'} size={16} />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-heading">{a.name}</p>
                      <p className="text-xs text-muted">{a.size}</p>
                    </div>
                    <IconBase name="download" size={16} className="text-muted" />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="message-square" size={16} /> {t('task.comments')}
            </h4>
            <CommentList cardId={card.id} comments={card.comments} />
          </div>
        </div>

        <div className="surface-card h-fit space-y-5 rounded-2xl border p-6">
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">{t('task.status')}</p>
            <select
              value={card.list}
              onChange={(e) => moveCard(card.id, e.target.value as Card['list'])}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            >
              {LISTS.map((l) => (
                <option key={l.id} value={l.id}>{t(`lists.${l.nameKey}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">{t('task.priority')}</p>
            <select
              value={card.priority}
              onChange={(e) => updateCard(card.id, { priority: e.target.value as Card['priority'] })}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            >
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>{t(`priorities.${p.nameKey}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-muted">{t('task.dueDate')}</p>
            <input
              type="date"
              value={card.dueDate ?? ''}
              onChange={(e) => updateCard(card.id, { dueDate: e.target.value || null })}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            />
            {card.dueDate && <p className="mt-1 text-xs text-muted">{formatDate(card.dueDate, i18n.language)}</p>}
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{t('task.assignees')}</p>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {assignees.map((m) => (
                <span key={m.id} className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 py-0.5 pl-0.5 pr-2 dark:bg-gray-800">
                  <Avatar src={m.avatar} name={m.name} size="xs" />
                  <span className="text-xs text-body">{m.name.split(' ')[0]}</span>
                </span>
              ))}
            </div>
            <select
              value=""
              onChange={(e) => e.target.value && toggleAssignee(Number(e.target.value))}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
            >
              <option value="">{t('task.toggleAssignee')}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{card.assigneeIds.includes(m.id) ? '✓ ' : ''}{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted">{t('task.labels')}</p>
            <div className="flex flex-wrap gap-1.5">
              {LABELS.map((l) => {
                const active = card.labelIds.includes(l.id)
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => toggleLabel(l.id)}
                    className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${active ? '' : 'opacity-50 hover:opacity-100'}`}
                    style={{ backgroundColor: `${l.color}1f`, color: l.color }}
                  >
                    {t(`labels.${l.nameKey}`)}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="border-t border-themed pt-4 text-xs text-muted">
            {t('task.inList', { list: t(`lists.${getList(card.list).nameKey}`) })}
          </div>
          <button
            type="button"
            onClick={() => {
              removeCard(card.id)
              navigate(project ? `/app/quadro/${project.id}` : '/app/projetos')
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-error-200 py-2 text-sm font-medium text-error-600 transition hover:bg-error-50 dark:border-error-500/30 dark:hover:bg-error-500/10"
          >
            <IconBase name="trash" size={15} /> {t('task.delete')}
          </button>
        </div>
      </div>
    </>
  )
}
