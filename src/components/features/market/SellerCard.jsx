import { useState } from 'react'
import { Check, Copy, Phone, Star } from 'lucide-react'
import { Avatar, Button, Card } from '@/components/ui'

/** Seller info with rating and a "show contact" reveal (+ copy). */
export function SellerCard({ seller, contact, isMine = false }) {
  const [revealed, setRevealed] = useState(isMine)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <Card as="section" aria-label="Продавець" className="p-5">
      <h2 className="mb-4 text-heading">{isMine ? 'Ваше оголошення' : 'Продавець'}</h2>
      <div className="flex items-center gap-3">
        <Avatar name={seller.name} size="lg" />
        <div className="min-w-0">
          <p className="font-bold">{seller.name}</p>
          <p className="text-sm text-muted">{seller.info}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm">
            {seller.rating ? (
              <>
                <Star className="size-3.5 fill-current text-amber-fg" aria-hidden />
                <span className="font-semibold">{seller.rating.toFixed(1)}</span>
                <span className="text-subtle">· {seller.deals} угод</span>
              </>
            ) : (
              <span className="text-subtle">Новий продавець</span>
            )}
          </p>
        </div>
      </div>
      <div className="mt-5">
        {revealed ? (
          <div className="flex items-center gap-2 rounded-control border border-line bg-field px-4 py-2.5 animate-fade-up">
            <Phone className="size-4 text-link" aria-hidden />
            <span className="flex-1 font-semibold">{contact}</span>
            <button type="button" onClick={copy} aria-label="Копіювати контакт" className="flex size-8 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">
              {copied ? <Check className="size-4 text-success" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            </button>
          </div>
        ) : (
          <Button fullWidth leftIcon={Phone} onClick={() => setRevealed(true)}>
            Показати контакт
          </Button>
        )}
      </div>
    </Card>
  )
}
