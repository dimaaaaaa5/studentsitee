import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Input } from './Input'

/** Password field with a show/hide toggle. */
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      type={visible ? 'text' : 'password'}
      leftIcon={Lock}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Приховати пароль' : 'Показати пароль'}
          aria-pressed={visible}
          className="flex size-8 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-2 hover:text-fg"
        >
          {visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
        </button>
      }
      {...props}
    />
  )
}
