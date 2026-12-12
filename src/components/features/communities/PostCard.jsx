import { Heart, MessageCircle, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Avatar, Badge, Card, IconButton } from '@/components/ui'
import { useActivity } from '@/hooks/useActivity'
import { useAuth } from '@/hooks/useAuth'
import { useOnline } from '@/hooks/useOnline'
import { cn } from '@/utils/cn'
import { formatRelative } from '@/utils/date'

/** Community post with like toggle. The student's own posts can be deleted. */
export function PostCard({ post, onDelete }) {
  const { isLiked, toggleLike } = useActivity()
  const { user } = useAuth()
  const mine = Boolean(post.ownerId) && post.ownerId === user?.id
  const liked = isLiked(post.id)
  const online = useOnline(post.ownerId)
  const likes = post.likes + (liked ? 1 : 0)

  return (
    <Card as="article" className="animate-fade-up p-5">
      <header className="flex items-start gap-3">
        <Avatar name={post.author} src={post.authorAvatarUrl} tone={post.authorAvatarTone} size="md" status={online ? 'online' : undefined} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-semibold">
            {post.ownerId && !mine ? (
              <Link to={`/students/${post.ownerId}`} className="hover:underline">
                {post.author}
              </Link>
            ) : (
              post.author
            )}
            {post.role && (
              <Badge tone="violet" size="sm">
                {post.role}
              </Badge>
            )}
            {mine && (
              <Badge tone="primary" size="sm">
                Ви
              </Badge>
            )}
          </p>
          <time dateTime={post.createdAt} className="text-xs text-subtle">
            {formatRelative(post.createdAt)}
          </time>
        </div>
        {mine && onDelete && <IconButton icon={Trash2} label="Видалити допис" variant="ghost" size="sm" onClick={() => onDelete(post.id)} />}
      </header>
      <p className="mt-3 leading-relaxed break-words whitespace-pre-line">{post.text}</p>
      <footer className="mt-4 flex items-center gap-4 border-t border-line pt-3">
        <button
          type="button"
          onClick={() => toggleLike(post.id)}
          aria-pressed={liked}
          aria-label={liked ? 'Прибрати вподобання' : 'Вподобати'}
          className={cn(
            'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold transition-colors',
            liked ? 'bg-pink/15 text-pink-fg' : 'text-muted hover:bg-surface-2 hover:text-fg',
          )}
        >
          <Heart className={cn('size-4 transition-transform', liked && 'scale-110 fill-current')} aria-hidden />
          {likes}
        </button>
        <span className="flex items-center gap-1.5 text-sm text-subtle" title="Коментарі">
          <MessageCircle className="size-4" aria-hidden />
          {post.comments}
        </span>
      </footer>
    </Card>
  )
}
