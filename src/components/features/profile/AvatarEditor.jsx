import { useRef, useState } from 'react'
import { Trash2, Upload } from 'lucide-react'
import { Avatar, Button } from '@/components/ui'
import { ToneSwatchPicker } from '@/components/widgets/ToneSwatchPicker'
import { fileToAvatarDataUrl } from '@/utils/image'

const TONES = ['violet', 'primary', 'cyan', 'green', 'amber', 'orange', 'pink']

/** Upload / remove a photo (resized locally) or pick an initials colour. */
export function AvatarEditor({ name, avatarUrl, avatarTone, onChange }) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setError('')
      await onChange({ avatarUrl: await fileToAvatarDataUrl(file) })
    } catch (err) {
      setError(err.message)
    }
  }

  const removePhoto = async () => {
    try {
      setError('')
      await onChange({ avatarUrl: null })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Avatar name={name} src={avatarUrl} tone={avatarTone} size="xl" />
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" leftIcon={Upload} onClick={() => inputRef.current?.click()}>
            {avatarUrl ? 'Змінити фото' : 'Завантажити фото'}
          </Button>
          {avatarUrl && (
            <Button size="sm" variant="ghost" leftIcon={Trash2} onClick={removePhoto}>
              Прибрати фото
            </Button>
          )}
          <input ref={inputRef} type="file" accept="image/*" className="sr-only" onChange={handleFile} aria-label="Файл фото профілю" />
        </div>
        {!avatarUrl && (
          <ToneSwatchPicker label="Колір аватара" value={avatarTone} onChange={(t) => onChange({ avatarTone: t })} tones={TONES} />
        )}
        <p className="text-xs text-subtle">JPG, PNG або WebP до 5 МБ. Фото обрізається до квадрата.</p>
        {error && (
          <p role="alert" className="text-meta text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
