import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { LABELS } from '@/data/board'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'
import { TextField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)
  const [notif, setNotif] = useState({ email: true, push: false, mentions: true, dueSoon: true })

  const profile = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '', company: user?.company ?? '' }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile(values)
        notify(t('settings.profile.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} size="lg" />
          <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('settings.profile.changePhoto')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.profile.name')} />
          <TextField name="email" label={t('settings.profile.email')} type="email" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="role" label={t('settings.profile.role')} />
          <TextField name="company" label={t('settings.profile.company')} />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.profile.save')}
        </button>
      </Form>
    </Formik>
  )

  const account = (
    <Formik
      initialValues={{ current: '', next: '', confirm: '' }}
      onSubmit={(_v, { resetForm, setSubmitting }) => {
        notify(t('settings.account.updated'))
        resetForm()
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <TextField name="current" label={t('settings.account.current')} type="password" />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="next" label={t('settings.account.new')} type="password" />
          <TextField name="confirm" label={t('settings.account.confirm')} type="password" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.account.update')}
        </button>
        <div className="mt-6 rounded-xl border border-error-200 p-5 dark:border-error-500/30">
          <h4 className="text-sm font-semibold text-error-600">{t('settings.account.dangerTitle')}</h4>
          <p className="mt-1 text-sm text-muted">{t('settings.account.dangerDesc')}</p>
          <button type="button" className="mt-3 rounded-lg border border-error-300 px-4 py-2 text-sm font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10">
            {t('settings.account.deleteAccount')}
          </button>
        </div>
      </Form>
    </Formik>
  )

  const Row = ({ k, val, onChange }: { k: string; val: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between border-b border-themed py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
        <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
      </div>
      <SwitchToggle checked={val} onChange={onChange} />
    </div>
  )

  const notifications = (
    <div className="max-w-xl">
      <Row k="email" val={notif.email} onChange={(v) => setNotif({ ...notif, email: v })} />
      <Row k="push" val={notif.push} onChange={(v) => setNotif({ ...notif, push: v })} />
      <Row k="mentions" val={notif.mentions} onChange={(v) => setNotif({ ...notif, mentions: v })} />
      <Row k="dueSoon" val={notif.dueSoon} onChange={(v) => setNotif({ ...notif, dueSoon: v })} />
      <button type="button" onClick={() => notify(t('settings.notifications.saved'))} className="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  const labels = (
    <div className="max-w-xl">
      <p className="mb-4 text-sm text-muted">{t('settings.labels.desc')}</p>
      <ul className="space-y-2">
        {LABELS.map((l) => (
          <li key={l.id} className="flex items-center gap-3 rounded-xl border border-themed p-3">
            <span className="h-4 w-4 rounded" style={{ backgroundColor: l.color }} />
            <span className="flex-1 text-sm font-medium text-heading">{t(`labels.${l.nameKey}`)}</span>
            <button type="button" className="text-gray-400 hover:text-brand-500"><IconBase name="edit" size={15} /></button>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-4 flex items-center gap-2 rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
        <IconBase name="plus" size={15} /> {t('settings.labels.add')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profile },
            { label: t('settings.tabs.account'), icon: 'lock', content: account },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifications },
            { label: t('settings.tabs.labels'), icon: 'tag', content: labels },
          ]}
        />
      </div>
    </>
  )
}
