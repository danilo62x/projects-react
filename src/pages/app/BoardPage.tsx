import { useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { useUiStore } from '@/stores/ui'
import { LISTS } from '@/data/board'
import { cardsByList, filterCards, membersByIds, projectProgress } from '@/data/query'
import type { ListId } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import Avatar, { AvatarGroup } from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import ProgressBar from '@/components/pm/ProgressBar'
import KanbanColumn from '@/components/pm/KanbanColumn'
import FilterBar from '@/components/pm/FilterBar'
import TaskModal from '@/components/pm/TaskModal'

export default function BoardPage() {
  const { t } = useTranslation()
  const { id } = useParams()
  const projectId = Number(id)
  const projects = usePmStore((s) => s.projects)
  const cards = usePmStore((s) => s.cards)
  const members = usePmStore((s) => s.members)
  const moveCard = usePmStore((s) => s.moveCard)
  const addCard = usePmStore((s) => s.addCard)
  const notify = useUiStore((s) => s.notifySuccess)

  const project = projects.find((p) => p.id === projectId)
  usePageTitle(project ? project.name : t('board.title'))

  const [dragId, setDragId] = useState<number | null>(null)
  const [overList, setOverList] = useState<ListId | null>(null)
  const [openCardId, setOpenCardId] = useState<number | null>(null)
  const [assigneeId, setAssigneeId] = useState<number | null>(null)
  const [labelId, setLabelId] = useState<string | null>(null)

  const boardId = project?.boardId ?? -1
  const projMembers = useMemo(() => (project ? membersByIds(members, project.memberIds) : []), [project, members])

  const grouped = useMemo(() => {
    const filtered = filterCards(cards, { assigneeId, labelId })
    return cardsByList(filtered, boardId)
  }, [cards, boardId, assigneeId, labelId])

  if (!project) {
    return (
      <EmptyState
        icon="folder"
        title={t('board.notFound')}
        action={
          <Link to="/app/projetos" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {t('board.backToProjects')}
          </Link>
        }
      />
    )
  }

  function handleDragStart(e: React.DragEvent, cardId: number) {
    setDragId(cardId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(cardId))
  }
  function handleDragEnd() {
    setDragId(null)
    setOverList(null)
  }
  function handleDrop(list: ListId, index?: number) {
    if (dragId != null) {
      const card = cards.find((c) => c.id === dragId)
      const changedList = card && card.list !== list
      moveCard(dragId, list, index)
      if (changedList) notify(t('board.moved', { list: t(`lists.${LISTS.find((l) => l.id === list)!.nameKey}`) }))
    }
    setDragId(null)
    setOverList(null)
  }

  const progress = projectProgress(cards, project)

  return (
    <div className="flex h-[calc(100vh-9rem)] flex-col">
      <PageHeader
        title={project.name}
        crumbs={[
          { label: t('appNav.projects'), href: '/app/projetos', icon: 'folder' },
          { label: project.name },
        ]}
        action={
          <div className="flex items-center gap-4">
            <div className="hidden items-center gap-3 sm:flex">
              <div className="w-32"><ProgressBar value={progress} size="sm" color={project.color} showLabel /></div>
              <AvatarGroup size="sm" extra={projMembers.length > 4 ? projMembers.length - 4 : undefined}>
                {projMembers.slice(0, 4).map((m) => (
                  <Avatar key={m.id} src={m.avatar} name={m.name} size="sm" />
                ))}
              </AvatarGroup>
            </div>
          </div>
        }
      />

      <div className="mb-4">
        <FilterBar
          members={projMembers}
          assigneeId={assigneeId}
          labelId={labelId}
          onAssignee={setAssigneeId}
          onLabel={setLabelId}
        />
      </div>

      <div className="flex flex-1 gap-4 overflow-x-auto overflow-y-hidden pb-4">
        {LISTS.map((list) => (
          <KanbanColumn
            key={list.id}
            list={list}
            cards={grouped[list.id] ?? []}
            dragId={dragId}
            isColumnOver={overList === list.id}
            onDragStartCard={handleDragStart}
            onDragEndCard={handleDragEnd}
            onColumnDragOver={() => setOverList(list.id)}
            onColumnDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverList((cur) => (cur === list.id ? null : cur))
            }}
            onDropAt={(index) => handleDrop(list.id, index)}
            onCardClick={(cardId) => setOpenCardId(cardId)}
            onAddCard={(title) => {
              addCard(boardId, list.id, { title })
              notify(t('board.cardAdded'))
            }}
          />
        ))}

        {/* Add column placeholder (lists are fixed in this template) */}
        <div className="flex w-72 shrink-0 items-start">
          <button
            type="button"
            disabled
            title={t('board.fixedListsHint')}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-themed py-3 text-sm font-medium text-muted opacity-60"
          >
            <IconBase name="plus" size={16} /> {t('board.addColumn')}
          </button>
        </div>
      </div>

      <TaskModal cardId={openCardId} onClose={() => setOpenCardId(null)} />
    </div>
  )
}
