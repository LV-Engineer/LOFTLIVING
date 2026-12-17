import { Send } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Field } from '@/components/Field'
import { PhotoLinks } from '@/components/PhotoLinks'
import { ResizableBottomSheetContent } from '@/components/ResizableBottomSheetContent'
import { SupportBadge } from '@/components/SupportBadge'
import { SupportStatusGraph } from '@/components/SupportStatusGraph'
import { buttonVariants } from '@/components/ui/button'
import { Sheet, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formatDate } from '@/lib/format'
import { telegramLink } from '@/lib/telegram'
import { SUPPORT_STATUSES, SUPPORT_TOPICS } from '@/lib/supportMeta'
import type { SupportRequest, SupportStatus } from '@/types/support'

const USERNAME_PATTERN = /^@[A-Za-z][A-Za-z0-9_]{4,31}$/

const contactLink = (contact: string): string | null => {
  const value = contact.trim()
  return USERNAME_PATTERN.test(value) ? telegramLink(value, null) : telegramLink(null, value)
}

type SupportSheetProps = {
  request: SupportRequest | null
  currentEmail: string | null
  onClose: () => void
  onChangeStatus: (request: SupportRequest, status: SupportStatus) => void
}

export const SupportSheet = ({ request, currentEmail, onClose, onChangeStatus }: SupportSheetProps) => {
  const [pendingStatus, setPendingStatus] = useState<SupportStatus | null>(null)

  const handleConfirm = () => {
    if (request && pendingStatus) onChangeStatus(request, pendingStatus)
    setPendingStatus(null)
  }

  return (
    <>
      <Sheet open={request !== null} onOpenChange={(open) => !open && onClose()}>
        <ResizableBottomSheetContent>
          {request && (
            <>
              <SheetHeader className="pt-6">
                <SheetTitle>Звернення {request.id.slice(0, 8)}</SheetTitle>
                <div>
                  <SupportBadge status={request.status} />
                </div>
              </SheetHeader>
              <dl className="grid gap-x-8 gap-y-4 px-4 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Тема" value={SUPPORT_TOPICS[request.topic].label} />
                <Field label="Замовлення" value={request.orderNumber ? `№${request.orderNumber}` : null} />
                <Field
                  label="Контакт"
                  value={
                    <span className="flex flex-wrap items-center gap-3">
                      {request.contact}
                      {contactLink(request.contact) && (
                        <a
                          href={contactLink(request.contact) ?? undefined}
                          target="_blank"
                          rel="noreferrer"
                          className={buttonVariants({ variant: 'outline', size: 'sm' })}
                        >
                          <Send />
                          Написати в Telegram
                        </a>
                      )}
                    </span>
                  }
                />
                <Field label="Менеджер" value={request.managerEmail} />
                <Field label="Створено" value={formatDate(request.createdAt)} />
                <Field label="Фото" value={request.photoUrls.length > 0 && <PhotoLinks urls={request.photoUrls} />} />
                <div className="md:col-span-2 xl:col-span-3">
                  <Field label="Опис" value={request.description} />
                </div>
              </dl>
              <div className="flex flex-col gap-3 px-4 pb-6">
                <span className="text-sm text-muted-foreground">Статус</span>
                <SupportStatusGraph
                  status={request.status}
                  canChange={request.managerEmail === null || request.managerEmail === currentEmail}
                  onSelect={setPendingStatus}
                />
              </div>
            </>
          )}
        </ResizableBottomSheetContent>
      </Sheet>
      <ConfirmDialog
        open={request !== null && pendingStatus !== null}
        title={`Змінити статус звернення ${request?.id.slice(0, 8) ?? ''}?`}
        description={`Статус зміниться на «${pendingStatus ? SUPPORT_STATUSES[pendingStatus].label : ''}».`}
        confirmLabel="Змінити статус"
        onConfirm={handleConfirm}
        onCancel={() => setPendingStatus(null)}
      />
    </>
  )
}
