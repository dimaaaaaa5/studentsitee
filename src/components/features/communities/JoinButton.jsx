import { Check, LogOut, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui'
import { useActivity } from '@/hooks/useActivity'

/** Join / leave toggle. When joined, hovering shows "Вийти" so the action is clear. */
export function JoinButton({ communityId, size = 'md', className }) {
  const { isJoined, toggleCommunity } = useActivity()
  const [hover, setHover] = useState(false)
  const joined = isJoined(communityId)

  return (
    <Button
      size={size}
      variant={joined ? (hover ? 'danger' : 'secondary') : 'primary'}
      leftIcon={joined ? (hover ? LogOut : Check) : Plus}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleCommunity(communityId)
        setHover(false)
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-pressed={joined}
      aria-label={joined ? 'Вийти зі спільноти' : 'Приєднатися до спільноти'}
      className={className}
    >
      {joined ? (hover ? 'Вийти' : 'Ви учасник') : 'Приєднатися'}
    </Button>
  )
}
