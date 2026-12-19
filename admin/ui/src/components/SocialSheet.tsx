import { CalendarCheck, RefreshCw, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '@/components/ConfirmDialog'
import { DateTimePicker } from '@/components/DateTimePicker'
import { Field } from '@/components/Field'
import { PhotoLinks } from '@/components/PhotoLinks'
import { ResizableBottomSheetContent } from '@/components/ResizableBottomSheetContent'
import { SocialBadge } from '@/components/SocialBadge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { formatDate, toDateTimeLocal } from '@/lib/format'
import { DELETABLE_STATUSES, EDITABLE_STATUSES } from '@/lib/socialMeta'
import type { SocialPost } from '@/types/social'

const DEFAULT_DELAY_MS = 60 * 60 * 1000
const CAPTION_LIMIT = 1024

type SocialSheetProps = {
  post: SocialPost | null
  onClose: () => void
  onApprove: (post: SocialPost, caption: string, publishAt: string) => void
  onRegenerate: (post: SocialPost) => void
  onDelete: (post: SocialPost) => void
}

type EditorProps = {
  post: SocialPost
  onApprove: (post: SocialPost, caption: string, publishAt: string) => void
  onRegenerate: (post: SocialPost) => void
  onAskDelete: () => void
}

type PendingAction = 'approve' | 'regenerate'

const SocialEditor = ({ post, onApprove, onRegenerate, onAskDelete }: EditorProps) => {
  const [pending, setPending] = useState<PendingAction | null>(null)
  const [caption, setCaption] = useState(post.caption ?? '')
  const [publishAt, setPublishAt] = useState(toDateTimeLocal(new Date(post.publishAt ?? Date.now() + DEFAULT_DELAY_MS)))
  const editable = EDITABLE_STATUSES.includes(post.status)
  const publishDate = new Date(publishAt)
  const canApprove = caption.trim().length > 0 && !Number.isNaN(publishDate.getTime())

  const handleConfirm = () => {
    if (pending === 'approve') onApprove(post, caption.trim(), publishDate.toISOString())
    if (pending === 'regenerate') onRegenerate(post)
    setPending(null)
  }

  return (
    <>
      <div className="flex flex-col gap-4 px-4 pb-6">
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">Підпис</span>
          {editable ? (
            <>
              <Textarea value={caption} maxLength={CAPTION_LIMIT} onChange={(event) => setCaption(event.target.value)} />
              <span className="text-xs text-muted-foreground">
                {caption.length} / {CAPTION_LIMIT}
              </span>
            </>
          ) : (
            <p className="text-sm whitespace-pre-wrap">{post.caption ?? 'Підпис ще генерується…'}</p>
          )}
        </div>
        {editable && (
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">Час публікації</span>
            <DateTimePicker value={publishAt} onChange={setPublishAt} />
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {editable && (
            <>
              <Button disabled={!canApprove} onClick={() => setPending('approve')}>
                <CalendarCheck />
                Затвердити
              </Button>
              <Button variant="outline" onClick={() => setPending('regenerate')}>
                <RefreshCw />
                Згенерувати заново
              </Button>
            </>
          )}
          {DELETABLE_STATUSES.includes(post.status) && (
            <Button variant="destructive" onClick={onAskDelete}>
              <Trash2 />
              Видалити
            </Button>
          )}
        </div>
      </div>
      <ConfirmDialog
        open={pending === 'approve'}
        title={`Затвердити публікацію ${post.number}?`}
        description={`Пост буде опубліковано в Telegram-каналі ${Number.isNaN(publishDate.getTime()) ? '' : formatDate(publishDate.toISOString())}.`}
        confirmLabel="Затвердити"
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />
      <ConfirmDialog
        open={pending === 'regenerate'}
        title="Згенерувати підпис заново?"
        description="Поточний підпис, зокрема ваші правки, буде замінено новим."
        confirmLabel="Згенерувати"
        onConfirm={handleConfirm}
        onCancel={() => setPending(null)}
      />
    </>
  )
}

export const SocialSheet = ({ post, onClose, onApprove, onRegenerate, onDelete }: SocialSheetProps) => {
  const [confirmDelete, setConfirmDelete] = useState(false)

  const handleDelete = () => {
    if (post) onDelete(post)
    setConfirmDelete(false)
  }

  return (
    <>
      <Sheet open={post !== null} onOpenChange={(open) => !open && onClose()}>
        <ResizableBottomSheetContent>
          {post && (
            <>
              <SheetHeader className="pt-6">
                <SheetTitle>Публікація {post.number}</SheetTitle>
                <div>
                  <SocialBadge status={post.status} />
                </div>
              </SheetHeader>
              <dl className="grid gap-x-8 gap-y-4 px-4 pb-4 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Замовлення" value={post.orderNumber ? `№${post.orderNumber}` : null} />
                <Field label="Менеджер" value={post.managerEmail} />
                <Field label="Створено" value={formatDate(post.createdAt)} />
                <Field label="Опубліковано" value={post.publishedAt ? formatDate(post.publishedAt) : null} />
                <Field label="Замовлень з поста" value={String(post.ordersCount)} />
                <Field label="Фото" value={<PhotoLinks urls={[post.photoUrl]} />} />
                {post.error && (
                  <div className="md:col-span-2 xl:col-span-3">
                    <Field label="Помилка" value={post.error} />
                  </div>
                )}
                <div className="md:col-span-2 xl:col-span-3">
                  <Field label="Опис для ШІ" value={post.brief} />
                </div>
              </dl>
              <SocialEditor
                key={post.id}
                post={post}
                onApprove={onApprove}
                onRegenerate={onRegenerate}
                onAskDelete={() => setConfirmDelete(true)}
              />
            </>
          )}
        </ResizableBottomSheetContent>
      </Sheet>
      <ConfirmDialog
        open={post !== null && confirmDelete}
        title={`Видалити публікацію ${post?.number ?? ''}?`}
        description="Чернетку буде видалено без можливості відновлення. Вже опубліковані пости видалити не можна."
        confirmLabel="Видалити"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  )
}
