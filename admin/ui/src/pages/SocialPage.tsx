import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { SocialConflictError, approvePost, deletePost, regeneratePost } from '@/api/social'
import { IconLabel } from '@/components/IconLabel'
import { Pagination } from '@/components/Pagination'
import { SearchInput } from '@/components/SearchInput'
import { SocialSheet } from '@/components/SocialSheet'
import { SocialTable } from '@/components/SocialTable'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usePagination } from '@/hooks/usePagination'
import { useSocial } from '@/hooks/useSocial'
import { PAGE_SIZE } from '@/lib/constants'
import { SOCIAL_STATUSES, SOCIAL_STATUS_CODES } from '@/lib/socialMeta'
import type { SocialPost } from '@/types/social'

const ALL = 'all'

const STATUS_ITEMS = [
  { value: ALL, label: 'Усі статуси', icon: null },
  ...SOCIAL_STATUS_CODES.map((code) => ({ value: code, label: SOCIAL_STATUSES[code].label, icon: SOCIAL_STATUSES[code].icon })),
]

export const SocialPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>(ALL)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { posts: allPosts, loading, reload } = useSocial()
  const selected = allPosts.find((post) => post.id === selectedId) ?? null

  const run = async (action: () => Promise<void>, success: string, failure: string, closeAfter = false) => {
    try {
      await action()
      toast.success(success)
      if (closeAfter) setSelectedId(null)
    } catch (error) {
      toast.error(error instanceof SocialConflictError ? 'Дію виконати не вдалося: статус поста вже змінився' : failure)
    } finally {
      reload()
    }
  }

  const handleApprove = (post: SocialPost, caption: string, publishAt: string) =>
    run(() => approvePost(post.id, caption, publishAt), `Публікацію ${post.number} заплановано`, 'Помилка збереження', true)

  const handleRegenerate = (post: SocialPost) =>
    run(() => regeneratePost(post.id), `Підпис публікації ${post.number} згенерується заново`, 'Помилка запиту', true)

  const handleDelete = (post: SocialPost) =>
    run(() => deletePost(post.id), `Публікацію ${post.number} видалено`, 'Помилка видалення', true)

  const posts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return allPosts.filter((post) => {
      if (status !== ALL && post.status !== status) return false
      if (!query) return true
      return post.orderNumber?.toLowerCase() === query || String(post.number) === query || post.caption?.toLowerCase().includes(query)
    })
  }, [allPosts, search, status])

  const { page, pageCount, pageItems, setPage } = usePagination(posts, PAGE_SIZE, `${search}|${status}`)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <SearchInput
          className="w-full sm:w-80"
          placeholder="Пошук: № публікації, № замовлення чи текст"
          value={search}
          onChange={setSearch}
        />
        <Select items={STATUS_ITEMS} value={status} onValueChange={(value) => setStatus(value ?? ALL)}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.icon ? <IconLabel icon={item.icon} label={item.label} /> : item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-xl border">
        <SocialTable
          posts={pageItems}
          onSelect={(post) => setSelectedId(post.id)}
          emptyText={loading ? 'Завантаження…' : 'Публікацій немає'}
        />
      </div>
      <Pagination page={page} pageCount={pageCount} total={posts.length} onChange={setPage} />
      <SocialSheet
        post={selected}
        onClose={() => setSelectedId(null)}
        onApprove={handleApprove}
        onRegenerate={handleRegenerate}
        onDelete={handleDelete}
      />
    </div>
  )
}
