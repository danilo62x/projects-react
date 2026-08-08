import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Comment } from '@/data/types'
import { usePmStore } from '@/stores/pm'
import { membersByIds } from '@/data/query'
import { fromNow } from '@/lib/format'
import Avatar from '@/components/ui/Avatar'
import IconBase from '@/components/ui/IconBase'

interface Props {
  cardId: number
  comments: Comment[]
}

export default function CommentList({ cardId, comments }: Props) {
  const { t, i18n } = useTranslation()
  const members = usePmStore((s) => s.members)
  const currentId = usePmStore((s) => s.currentMemberId)
  const addComment = usePmStore((s) => s.addComment)
  const [body, setBody] = useState('')

  const me = membersByIds(members, [currentId])[0]

  return (
    <div>
      <ul className="space-y-4">
        {comments.length === 0 && <li className="text-sm text-muted">{t('task.noComments')}</li>}
        {comments.map((cm) => {
          const author = members.find((m) => m.id === cm.authorId)
          return (
            <li key={cm.id} className="flex gap-3">
              <Avatar src={author?.avatar} name={author?.name} size="sm" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-heading">{author?.name ?? '—'}</span>
                  <span className="text-xs text-muted">{fromNow(cm.createdAt, i18n.language)}</span>
                </div>
                <p className="mt-0.5 text-sm text-body">{cm.body}</p>
              </div>
            </li>
          )
        })}
      </ul>

      <form
        className="mt-4 flex gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          if (!body.trim()) return
          addComment(cardId, body.trim())
          setBody('')
        }}
      >
        <Avatar src={me?.avatar} name={me?.name} size="sm" />
        <div className="relative flex-1">
          <input
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t('task.commentPlaceholder')}
            className="focus-ring h-10 w-full rounded-lg border border-themed bg-transparent pl-3 pr-10 text-sm text-body placeholder:text-muted"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-500 hover:text-brand-600"
            aria-label={t('task.send')}
          >
            <IconBase name="send" size={18} />
          </button>
        </div>
      </form>
    </div>
  )
}
