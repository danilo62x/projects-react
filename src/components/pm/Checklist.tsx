import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ChecklistItem } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import ProgressBar from './ProgressBar'
import IconBase from '@/components/ui/IconBase'

interface Props {
  cardId: number
  items: ChecklistItem[]
}

export default function Checklist({ cardId, items }: Props) {
  const { t } = useTranslation()
  const toggle = usePmStore((s) => s.toggleChecklistItem)
  const add = usePmStore((s) => s.addChecklistItem)
  const remove = usePmStore((s) => s.removeChecklistItem)
  const [text, setText] = useState('')

  const done = items.filter((i) => i.done).length
  const pct = items.length === 0 ? 0 : Math.round((done / items.length) * 100)

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-muted">
          {done}/{items.length} {t('task.checklistDone')}
        </span>
        <span className="text-xs font-semibold text-heading">{pct}%</span>
      </div>
      <ProgressBar value={pct} size="sm" color="#12b76a" />

      <ul className="mt-3 space-y-1.5">
        {items.map((item) => (
          <li key={item.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1 hover:bg-gray-50 dark:hover:bg-white/5">
            <button
              type="button"
              onClick={() => toggle(cardId, item.id)}
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                item.done ? 'border-success-500 bg-success-500 text-white' : 'border-themed'
              }`}
              aria-pressed={item.done}
            >
              {item.done && <IconBase name="check" size={11} strokeWidth={3} />}
            </button>
            <span className={`flex-1 text-sm ${item.done ? 'text-muted line-through' : 'text-body'}`}>{item.text}</span>
            <button
              type="button"
              onClick={() => remove(cardId, item.id)}
              className="text-gray-400 opacity-0 transition hover:text-error-500 group-hover:opacity-100"
              aria-label={t('common.delete')}
            >
              <IconBase name="x" size={14} />
            </button>
          </li>
        ))}
      </ul>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          add(cardId, text.trim())
          setText('')
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('task.checklistPlaceholder')}
          className="focus-ring h-9 flex-1 rounded-lg border border-themed bg-transparent px-3 text-sm text-body placeholder:text-muted"
        />
        <button type="submit" className="rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
          {t('common.add')}
        </button>
      </form>
    </div>
  )
}
