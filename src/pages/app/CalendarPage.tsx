import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { getList } from '@/data/board'
import { sameDay } from '@/data/query'
import type { Card } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import IconBase from '@/components/ui/IconBase'

export default function CalendarPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('calendar.title'))
  const cards = usePmStore((s) => s.cards)
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const lang = i18n.language === 'pt-BR' ? 'pt-BR' : i18n.language === 'es' ? 'es-ES' : 'en-US'
  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(lang, { weekday: 'short' })
    // Week starts on Sunday for a simple grid.
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2023, 0, 1 + i)))
  }, [lang])

  const dated = useMemo(() => cards.filter((c) => c.dueDate), [cards])

  const grid = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const first = new Date(year, month, 1)
    const startOffset = first.getDay()
    const start = new Date(year, month, 1 - startOffset)
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(start)
      date.setDate(start.getDate() + i)
      return date
    })
  }, [cursor])

  const monthLabel = new Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' }).format(cursor)
  const today = new Date()

  function cardsOn(date: Date): Card[] {
    return dated.filter((c) => sameDay(new Date(c.dueDate as string), date))
  }

  return (
    <>
      <PageHeader
        title={t('calendar.title')}
        subtitle={t('calendar.subtitle')}
        action={
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800">
              <IconBase name="chevron-right" size={16} className="rotate-180" />
            </button>
            <span className="min-w-[150px] text-center text-sm font-semibold capitalize text-heading">{monthLabel}</span>
            <button type="button" onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800">
              <IconBase name="chevron-right" size={16} />
            </button>
            <button type="button" onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))} className="ml-1 rounded-lg border border-themed px-3 py-1.5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
              {t('calendar.today')}
            </button>
          </div>
        }
      />

      <div className="surface-card overflow-hidden rounded-2xl border">
        <div className="grid grid-cols-7 border-b border-themed">
          {weekdays.map((d) => (
            <div key={d} className="px-2 py-2.5 text-center text-xs font-semibold uppercase text-muted">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {grid.map((date, i) => {
            const inMonth = date.getMonth() === cursor.getMonth()
            const isToday = sameDay(date, today)
            const items = cardsOn(date)
            return (
              <div
                key={i}
                className={`min-h-[104px] border-b border-r border-themed p-1.5 last:border-r-0 [&:nth-child(7n)]:border-r-0 ${inMonth ? '' : 'bg-gray-50/50 dark:bg-white/[0.02]'}`}
              >
                <div className="mb-1 flex justify-end">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${isToday ? 'bg-brand-500 text-white' : inMonth ? 'text-heading' : 'text-gray-400'}`}>
                    {date.getDate()}
                  </span>
                </div>
                <div className="space-y-1">
                  {items.slice(0, 3).map((c) => (
                    <Link
                      key={c.id}
                      to={`/app/tarefa/${c.id}`}
                      className="block truncate rounded px-1.5 py-0.5 text-[11px] font-medium text-white"
                      style={{ backgroundColor: getList(c.list).color }}
                      title={c.title}
                    >
                      {c.title}
                    </Link>
                  ))}
                  {items.length > 3 && <p className="px-1 text-[11px] text-muted">+{items.length - 3}</p>}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
