import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Card, ListDef } from '@/data/types'
import TaskCard from './TaskCard'
import IconBase from '@/components/ui/IconBase'

interface Props {
  list: ListDef
  cards: Card[]
  dragId: number | null
  isColumnOver: boolean
  onDragStartCard: (e: React.DragEvent, cardId: number) => void
  onDragEndCard: () => void
  /** Drop the dragged card into this list at `index` (append when undefined). */
  onDropAt: (index?: number) => void
  /** Fired while hovering the column so the board can highlight it. */
  onColumnDragOver: () => void
  onColumnDragLeave: (e: React.DragEvent) => void
  onCardClick: (cardId: number) => void
  /** Inline add-card handler. */
  onAddCard: (title: string) => void
}

export default function KanbanColumn({
  list,
  cards,
  dragId,
  isColumnOver,
  onDragStartCard,
  onDragEndCard,
  onDropAt,
  onColumnDragOver,
  onColumnDragLeave,
  onCardClick,
  onAddCard,
}: Props) {
  const { t } = useTranslation()
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [overIndex, setOverIndex] = useState<number | null>(null)

  function submitAdd() {
    if (title.trim()) {
      onAddCard(title.trim())
      setTitle('')
    }
    setAdding(false)
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        e.dataTransfer.dropEffect = 'move'
        onColumnDragOver()
      }}
      onDragLeave={onColumnDragLeave}
      onDrop={(e) => {
        e.preventDefault()
        onDropAt(overIndex ?? undefined)
        setOverIndex(null)
      }}
      className={`flex max-h-full w-72 shrink-0 flex-col rounded-2xl border p-3 transition ${
        isColumnOver ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-500/10' : 'border-themed bg-card-bg surface-card'
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: list.color }} />
          <span className="text-sm font-semibold text-heading">{t(`lists.${list.nameKey}`)}</span>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">
            {cards.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="text-muted transition hover:text-brand-500"
          aria-label={t('board.addCard')}
        >
          <IconBase name="plus" size={16} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 overflow-y-auto no-scrollbar" style={{ minHeight: 60 }}>
        {cards.map((card, i) => (
          <div
            key={card.id}
            onDragOver={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onColumnDragOver()
              // Drop above or below this card depending on cursor position.
              const rect = e.currentTarget.getBoundingClientRect()
              const after = e.clientY - rect.top > rect.height / 2
              setOverIndex(after ? i + 1 : i)
            }}
          >
            {overIndex === i && dragId != null && <DropMarker />}
            <TaskCard
              card={card}
              dragging={dragId === card.id}
              onDragStart={onDragStartCard}
              onDragEnd={onDragEndCard}
              onClick={() => onCardClick(card.id)}
            />
            {overIndex === i + 1 && i === cards.length - 1 && dragId != null && <DropMarker />}
          </div>
        ))}

        {cards.length === 0 && (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-6 text-xs text-muted">
            {t('board.dropHere')}
          </div>
        )}

        {adding && (
          <div className="surface-card rounded-xl border p-2">
            <textarea
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submitAdd()
                }
                if (e.key === 'Escape') setAdding(false)
              }}
              rows={2}
              placeholder={t('board.cardTitlePlaceholder')}
              className="focus-ring w-full resize-none rounded-lg border border-themed bg-transparent p-2 text-sm text-body placeholder:text-muted"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={submitAdd}
                className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600"
              >
                {t('board.addCard')}
              </button>
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:text-body"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        )}
      </div>

      {!adding && (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="mt-2.5 flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-muted transition hover:bg-gray-50 hover:text-brand-500 dark:hover:bg-white/5"
        >
          <IconBase name="plus" size={15} /> {t('board.addCard')}
        </button>
      )}
    </div>
  )
}

function DropMarker() {
  return <div className="my-1 h-0.5 rounded-full bg-brand-500" />
}
