import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { projectProgress } from '@/data/query'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'

export default function TimelinePage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('timeline.title'))
  const projects = usePmStore((s) => s.projects)
  const cards = usePmStore((s) => s.cards)

  // Build a month axis spanning all project start→due ranges.
  const { months, min, span } = useMemo(() => {
    const starts = projects.map((p) => new Date(p.createdAt).getTime())
    const ends = projects.map((p) => new Date(p.dueDate).getTime())
    const minT = Math.min(...starts)
    const maxT = Math.max(...ends)
    const minD = new Date(minT)
    const start = new Date(minD.getFullYear(), minD.getMonth(), 1)
    const maxD = new Date(maxT)
    const end = new Date(maxD.getFullYear(), maxD.getMonth() + 1, 1)
    const monthList: Date[] = []
    const cur = new Date(start)
    while (cur < end) {
      monthList.push(new Date(cur))
      cur.setMonth(cur.getMonth() + 1)
    }
    return { months: monthList, min: start.getTime(), span: end.getTime() - start.getTime() }
  }, [projects])

  const lang = i18n.language === 'pt-BR' ? 'pt-BR' : i18n.language === 'es' ? 'es-ES' : 'en-US'
  const monthFmt = new Intl.DateTimeFormat(lang, { month: 'short' })

  function pct(t0: number) {
    return ((t0 - min) / span) * 100
  }

  return (
    <>
      <PageHeader title={t('timeline.title')} subtitle={t('timeline.subtitle')} />

      <div className="surface-card overflow-x-auto rounded-2xl border p-5">
        <div className="min-w-[760px]">
          {/* Month header */}
          <div className="flex border-b border-themed pb-2 pl-48">
            {months.map((m, i) => (
              <div key={i} className="flex-1 text-center text-xs font-medium capitalize text-muted">
                {monthFmt.format(m)}
              </div>
            ))}
          </div>

          {/* Project rows */}
          <div className="mt-3 space-y-3">
            {projects.map((p) => {
              const startPct = pct(new Date(p.createdAt).getTime())
              const endPct = pct(new Date(p.dueDate).getTime())
              const width = Math.max(2, endPct - startPct)
              const progress = projectProgress(cards, p)
              return (
                <div key={p.id} className="flex items-center">
                  <div className="w-48 shrink-0 pr-3">
                    <Link to={`/app/quadro/${p.id}`} className="flex items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: p.color }}>{p.key}</span>
                      <span className="truncate text-sm font-medium text-heading">{p.name}</span>
                    </Link>
                  </div>
                  <div className="relative h-9 flex-1">
                    {/* grid lines */}
                    <div className="absolute inset-0 flex">
                      {months.map((_, i) => (
                        <div key={i} className="flex-1 border-l border-themed/60 first:border-l-0" />
                      ))}
                    </div>
                    {/* bar */}
                    <div
                      className="absolute top-1.5 flex h-6 items-center overflow-hidden rounded-md"
                      style={{ left: `${startPct}%`, width: `${width}%`, backgroundColor: `${p.color}33` }}
                      title={`${formatDate(p.createdAt, i18n.language)} → ${formatDate(p.dueDate, i18n.language)}`}
                    >
                      <div className="h-full rounded-md" style={{ width: `${progress}%`, backgroundColor: p.color }} />
                      <span className="absolute left-2 text-[11px] font-medium text-heading">{progress}%</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}
