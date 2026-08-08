import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { useUiStore } from '@/stores/ui'
import { projectProgress, projectCardCount, membersByIds } from '@/data/query'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import ModalBase from '@/components/ui/ModalBase'
import IconBase from '@/components/ui/IconBase'
import Avatar, { AvatarGroup } from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import ProgressBar from '@/components/pm/ProgressBar'
import { TextField, TextAreaField } from '@/components/ui/FormikField'

const STATUS_COLOR = { active: 'success', planning: 'brand', paused: 'warning', completed: 'gray' } as const
const PROJECT_COLORS = ['#465fff', '#12b76a', '#f79009', '#7592ff', '#ee46bc', '#0ba5ec', '#f04438']

export default function ProjectsPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('projects.title'))
  const navigate = useNavigate()
  const projects = usePmStore((s) => s.projects)
  const cards = usePmStore((s) => s.cards)
  const members = usePmStore((s) => s.members)
  const addProject = usePmStore((s) => s.addProject)
  const notify = useUiStore((s) => s.notifySuccess)
  const [modalOpen, setModalOpen] = useState(false)

  const schema = Yup.object({
    name: Yup.string().required(t('projects.errors.name')),
    key: Yup.string().max(5, t('projects.errors.key')).required(t('projects.errors.key')),
  })

  return (
    <>
      <PageHeader
        title={t('projects.title')}
        subtitle={t('projects.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('projects.new')}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => {
          const progress = projectProgress(cards, p)
          const count = projectCardCount(cards, p)
          const projMembers = membersByIds(members, p.memberIds)
          return (
            <Link
              key={p.id}
              to={`/app/quadro/${p.id}`}
              className="surface-card group flex flex-col rounded-2xl border p-5 transition hover:shadow-theme-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: p.color }}>
                    {p.key}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-heading group-hover:text-brand-600">{p.name}</h3>
                    <p className="text-xs text-muted">{t('projects.tasksCount', { count })}</p>
                  </div>
                </div>
                <Badge color={STATUS_COLOR[p.status]}>{t(`projects.statuses.${p.status}`)}</Badge>
              </div>

              <p className="mt-4 line-clamp-2 flex-1 text-sm text-muted">{p.description}</p>

              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-muted">{t('projects.progress')}</span>
                  <span className="font-semibold text-heading">{progress}%</span>
                </div>
                <ProgressBar value={progress} size="sm" color={p.color} />
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
                <AvatarGroup size="xs" extra={projMembers.length > 4 ? projMembers.length - 4 : undefined}>
                  {projMembers.slice(0, 4).map((m) => (
                    <Avatar key={m.id} src={m.avatar} name={m.name} size="xs" />
                  ))}
                </AvatarGroup>
                <span className="flex items-center gap-1 text-xs text-muted">
                  <IconBase name="calendar" size={13} />
                  {formatDate(p.dueDate, i18n.language)}
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('projects.newTitle')} size="md">
        <Formik
          initialValues={{ name: '', key: '', description: '' }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            const color = PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)]
            const project = addProject({
              name: values.name,
              key: values.key.toUpperCase(),
              description: values.description,
              color,
              memberIds: [1],
              dueDate: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
              status: 'planning',
            })
            notify(t('projects.created'))
            setSubmitting(false)
            setModalOpen(false)
            navigate(`/app/quadro/${project.id}`)
          }}
        >
          <Form className="space-y-4">
            <div className="grid grid-cols-[1fr_120px] gap-4">
              <TextField name="name" label={t('projects.fields.name')} placeholder={t('projects.namePlaceholder')} />
              <TextField name="key" label={t('projects.fields.key')} placeholder="WEB" maxLength={5} />
            </div>
            <TextAreaField name="description" label={t('projects.fields.description')} rows={3} placeholder={t('projects.descPlaceholder')} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('projects.create')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
