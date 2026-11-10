import { useState } from 'react'
import { Send } from 'lucide-react'
import { Avatar, Button, Card } from '@/components/ui'

const MAX = 1000

/** New-post form shown to community members. */
export function PostComposer({ authorName, avatarTone, avatarUrl, communityName, onSubmit }) {
  const [text, setText] = useState('')
  const trimmed = text.trim()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!trimmed) return
    onSubmit(trimmed)
    setText('')
  }

  return (
    <Card as="form" onSubmit={handleSubmit} className="p-5" aria-label="Новий допис">
      <div className="flex gap-3">
        <Avatar name={authorName} src={avatarUrl} tone={avatarTone} size="md" />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(e)
          }}
          maxLength={MAX}
          rows={2}
          placeholder={`Напишіть допис для «${communityName}»…`}
          aria-label="Текст допису"
          className="min-h-12 flex-1 resize-y rounded-control border border-line bg-field px-4 py-3 text-[0.9375rem] text-fg placeholder:text-subtle hover:border-line-strong focus:border-primary focus:ring-4 focus:ring-primary/20 focus:outline-none"
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 pl-14">
        <span className="text-xs text-subtle">
          {text.length > 0 ? `${text.length}/${MAX}` : 'Ctrl + Enter — опублікувати'}
        </span>
        <Button type="submit" size="sm" leftIcon={Send} disabled={!trimmed}>
          Опублікувати
        </Button>
      </div>
    </Card>
  )
}
