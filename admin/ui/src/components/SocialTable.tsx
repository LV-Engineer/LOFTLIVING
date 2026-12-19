import { SocialBadge } from '@/components/SocialBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '@/lib/format'
import type { SocialPost } from '@/types/social'

type SocialTableProps = {
  posts: SocialPost[]
  onSelect: (post: SocialPost) => void
  emptyText: string
}

export const SocialTable = ({ posts, onSelect, emptyText }: SocialTableProps) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-16">№</TableHead>
        <TableHead>Замовлення</TableHead>
        <TableHead>Підпис</TableHead>
        <TableHead>Статус</TableHead>
        <TableHead>Публікація</TableHead>
        <TableHead>Замовлень з поста</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {posts.map((post) => (
        <TableRow key={post.id} className="cursor-pointer" onClick={() => onSelect(post)}>
          <TableCell className="text-muted-foreground">{post.number}</TableCell>
          <TableCell>{post.orderNumber ? `№${post.orderNumber}` : '—'}</TableCell>
          <TableCell className="max-w-xs truncate">{post.caption ?? '—'}</TableCell>
          <TableCell>
            <SocialBadge status={post.status} />
          </TableCell>
          <TableCell className="text-muted-foreground">
            {post.publishedAt ? formatDate(post.publishedAt) : post.publishAt ? formatDate(post.publishAt) : '—'}
          </TableCell>
          <TableCell>{post.ordersCount}</TableCell>
        </TableRow>
      ))}
      {posts.length === 0 && (
        <TableRow>
          <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
            {emptyText}
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
)
