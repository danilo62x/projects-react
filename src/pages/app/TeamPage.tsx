import { useMemo, useState } from 'react'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import type { ColumnDef } from '@tanstack/react-table'
import { usePageTitle } from '@/hooks/usePageTitle'
import { usePmStore } from '@/stores/pm'
import { useUiStore } from '@/stores/ui'
import type { Member } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import DataTable from '@/components/ui/DataTable'
import ModalBase from '@/components/ui/ModalBase'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import IconBase from '@/components/ui/IconBase'
import { TextField, SelectField } from '@/components/ui/FormikField'

const ROLE_COLOR = { admin: 'brand', manager: 'success', member: 'gray', viewer: 'warning' } as const

export default function TeamPage() {
  const { t } = useTranslation()
  usePageTitle(t('team.title'))
  const members = usePmStore((s) => s.members)
  const projects = usePmStore((s) => s.projects)
  const addMember = usePmStore((s) => s.addMember)
  const notify = useUiStore((s) => s.notifySuccess)
  const [modalOpen, setModalOpen] = useState(false)

  const columns = useMemo<ColumnDef<Member, any>[]>(
    () => [
      {
        accessorKey: 'name',
        header: t('team.columns.name'),
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar src={row.original.avatar} name={row.original.name} size="sm" />
            <div>
              <p className="font-medium text-heading">{row.original.name}</p>
              <p className="text-xs text-muted">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: 'role',
        header: t('team.columns.role'),
        cell: ({ getValue }) => <Badge color={ROLE_COLOR[getValue() as Member['role']]}>{t(`roles.${getValue()}`)}</Badge>,
      },
      {
        id: 'projects',
        header: t('team.columns.projects'),
        accessorFn: (m) => m.projects.length,
        cell: ({ row }) => <span className="text-muted">{t('team.projectsCount', { count: row.original.projects.length })}</span>,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        cell: () => (
          <button type="button" className="text-gray-400 hover:text-brand-500">
            <IconBase name="dots-vertical" size={18} />
          </button>
        ),
      },
    ],
    [t]
  )

  const schema = Yup.object({
    name: Yup.string().required(t('team.errors.name')),
    email: Yup.string().email(t('team.errors.email')).required(t('team.errors.email')),
  })

  return (
    <>
      <PageHeader
        title={t('team.title')}
        subtitle={t('team.subtitle')}
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            <IconBase name="plus" size={16} /> {t('team.invite')}
          </button>
        }
      />

      <DataTable columns={columns} data={members} pageSize={8} />

      <ModalBase open={modalOpen} onClose={() => setModalOpen(false)} title={t('team.inviteTitle')} size="md">
        <Formik
          initialValues={{ name: '', email: '', role: 'member' as Member['role'], project: String(projects[0]?.id ?? '') }}
          validationSchema={schema}
          onSubmit={(values, { setSubmitting }) => {
            addMember({
              name: values.name,
              email: values.email,
              role: values.role,
              projects: values.project ? [Number(values.project)] : [],
            })
            notify(t('team.invited'))
            setSubmitting(false)
            setModalOpen(false)
          }}
        >
          <Form className="space-y-4">
            <TextField name="name" label={t('team.fields.name')} placeholder="Maria Silva" />
            <TextField name="email" label={t('team.fields.email')} type="email" placeholder="maria@empresa.com" />
            <div className="grid grid-cols-2 gap-4">
              <SelectField name="role" label={t('team.fields.role')}>
                {(['admin', 'manager', 'member', 'viewer'] as const).map((r) => (
                  <option key={r} value={r}>{t(`roles.${r}`)}</option>
                ))}
              </SelectField>
              <SelectField name="project" label={t('team.fields.project')}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </SelectField>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                {t('common.cancel')}
              </button>
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
                {t('team.sendInvite')}
              </button>
            </div>
          </Form>
        </Formik>
      </ModalBase>
    </>
  )
}
