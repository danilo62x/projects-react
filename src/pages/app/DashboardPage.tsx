import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { usePmStore } from '@/stores/pm'
import { WEEK_ACTIVITY, BURNDOWN } from '@/data/mock'
import { computeMetrics, tasksByList, isToday, isOverdue, projectProgress } from '@/data/query'
import { fromNow, formatDate } from '@/lib/format'
import { getList } from '@/data/board'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import ApexChart from '@/components/ui/ApexChart'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'
import ProgressBar from '@/components/pm/ProgressBar'
import PriorityPill from '@/components/pm/PriorityPill'

const ACTIVITY_ICON: Record<string, string> = {
  created: 'plus',
  moved: 'arrow-right',
  commented: 'message-square',
  completed: 'check-circle',
  assigned: 'user',
  due: 'clock',
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const cards = usePmStore((s) => s.cards)
  const projects = usePmStore((s) => s.projects)
  const members = usePmStore((s) => s.members)
  const activity = usePmStore((s) => s.activity)
  const currentId = usePmStore((s) => s.currentMemberId)

  const m = computeMetrics(cards, projects)
  const byList = tasksByList(cards)
  const myToday = cards
    .filter((c) => c.assigneeIds.includes(currentId) && c.list !== 'done' && (isToday(c.dueDate) || isOverdue(c.dueDate)))
    .slice(0, 5)
  const recentActivity = activity.slice(0, 6)
  const featured = projects.filter((p) => p.status === 'active' || p.status === 'planning').slice(0, 3)

  const statusOptions: ApexOptions = {
    labels: byList.map((b) => t(`lists.${b.list.nameKey}`)),
    colors: byList.map((b) => b.list.color),
    legend: { position: 'bottom' },
    plotOptions: { pie: { donut: { size: '68%' } } },
    dataLabels: { enabled: false },
    stroke: { width: 0 },
  }

  const weekOptions: ApexOptions = {
    chart: { type: 'bar', stacked: false },
    plotOptions: { bar: { columnWidth: '45%', borderRadius: 3 } },
    xaxis: { categories: WEEK_ACTIVITY.categories },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }

  const burndownOptions: ApexOptions = {
    chart: { type: 'line' },
    xaxis: { categories: BURNDOWN.categories },
    stroke: { curve: 'smooth', width: [2, 3], dashArray: [5, 0] },
    legend: { show: true, position: 'top' },
    colors: ['#98a2b3', '#465fff'],
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('dashboard.kpis.openTasks')} value={m.openTasks} icon="check-circle" accent="brand" trend="up" trendValue="8%" />
        <StatsCard title={t('dashboard.kpis.completed')} value={m.completedThisWeek} icon="check" accent="success" trend="up" trendValue="14%" />
        <StatsCard title={t('dashboard.kpis.overdue')} value={m.overdue} icon="clock" accent="error" />
        <StatsCard title={t('dashboard.kpis.projects')} value={m.activeProjects} icon="folder" accent="info" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.statusTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="donut" height={300} series={byList.map((b) => b.count)} options={statusOptions} />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.weekTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="bar"
              height={300}
              series={[
                { name: t('dashboard.weekLegend.created'), data: WEEK_ACTIVITY.created },
                { name: t('dashboard.weekLegend.completed'), data: WEEK_ACTIVITY.completed },
              ]}
              options={weekOptions}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.burndownTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="line"
              height={280}
              series={[
                { name: t('dashboard.burndownLegend.ideal'), data: BURNDOWN.ideal },
                { name: t('dashboard.burndownLegend.actual'), data: BURNDOWN.actual },
              ]}
              options={burndownOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.myToday')}</h3>
            <Link to="/app/minhas-tarefas" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          {myToday.length === 0 ? (
            <p className="mt-6 text-center text-sm text-muted">{t('dashboard.noTasks')}</p>
          ) : (
            <ul className="mt-4 divide-y divide-themed">
              {myToday.map((c) => (
                <li key={c.id}>
                  <Link to={`/app/tarefa/${c.id}`} className="flex items-center gap-3 py-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `${getList(c.list).color}1f`, color: getList(c.list).color }}>
                      <IconBase name="check-circle" size={15} />
                    </span>
                    <p className="flex-1 truncate text-sm text-body">{c.title}</p>
                    <PriorityPill priority={c.priority} size="sm" iconOnly />
                    {c.dueDate && <span className={`text-xs ${isOverdue(c.dueDate) ? 'text-error-500' : 'text-muted'}`}>{formatDate(c.dueDate, lang)}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.featuredProjects')}</h3>
            <Link to="/app/projetos" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-4 space-y-4">
            {featured.map((p) => {
              const progress = projectProgress(cards, p)
              return (
                <Link key={p.id} to={`/app/quadro/${p.id}`} className="block rounded-xl border border-themed p-4 transition hover:shadow-theme-md">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white" style={{ backgroundColor: p.color }}>{p.key}</span>
                      <span className="text-sm font-semibold text-heading">{p.name}</span>
                    </div>
                    <span className="text-xs font-medium text-muted">{progress}%</span>
                  </div>
                  <div className="mt-3"><ProgressBar value={progress} size="sm" color={p.color} /></div>
                </Link>
              )
            })}
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.recentActivity')}</h3>
          <ul className="mt-4 space-y-4">
            {recentActivity.map((a) => {
              const member = members.find((mm) => mm.id === a.memberId)
              const text = a.kind === 'moved' || a.kind === 'completed'
                ? t(`activity.${a.kind}`, { name: member?.name, card: a.cardTitle, list: a.meta ? t(`lists.${getList(a.meta as any).nameKey}`) : '' })
                : t(`activity.${a.kind}`, { name: member?.name, card: a.cardTitle })
              return (
                <li key={a.id} className="flex gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                    <IconBase name={ACTIVITY_ICON[a.kind] ?? 'activity'} size={13} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-body">{text}</p>
                    <p className="text-xs text-muted">{fromNow(a.createdAt, lang)}</p>
                  </div>
                  <Avatar src={member?.avatar} name={member?.name} size="xs" />
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </>
  )
}
