import { useState } from 'react'
import { Flag } from 'lucide-react'
import { Button, ChipGroup, Field, IconButton, Modal, Textarea } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { REPORT_REASON_OPTIONS, REPORT_TARGETS, createReport } from '@/services/reportService'

export function ReportButton({ kind, item, className, compact = false, iconOnly = false }) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState('')
  if (!user || !item.ownerId || item.ownerId === user.id || (kind === 'event' && item.type === 'deadline')) return null

  const label = result || 'Поскаржитися'
  const buttonProps = { size: 'sm', variant: 'ghost', className, onClick: () => setOpen(true), disabled: Boolean(result), title: label }
  return (
    <>
      {iconOnly ? (
        <IconButton icon={Flag} label={result || `Поскаржитися на ${REPORT_TARGETS[kind]}`} {...buttonProps} />
      ) : (
        <Button leftIcon={Flag} {...buttonProps}>
          <span className={compact && !result ? 'sr-only sm:not-sr-only' : undefined}>{label}</span>
        </Button>
      )}
      {open && <ReportDialog kind={kind} item={item} onClose={() => setOpen(false)} onSent={setResult} />}
    </>
  )
}

export function ReportDialog({ kind, item, onClose, onSent }) {
  const [reason, setReason] = useState('spam')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (reason === 'other' && description.trim().length < 5) return setError('Опишіть, що не так, хоча б кількома словами.')
    setSaving(true)
    setError('')
    try {
      await createReport({ kind, id: item.id, reason, description })
      onSent('Скаргу надіслано')
      onClose()
    } catch (err) {
      if (err.code === '23505') {
        onSent('Ви вже скаржилися')
        onClose()
      } else setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`Поскаржитися на ${REPORT_TARGETS[kind]}`} description={`«${item.title}»`}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field id="report-reason" label="Причина">
          <ChipGroup label="Причина" options={REPORT_REASON_OPTIONS} value={reason} onChange={setReason} />
        </Field>
        <Textarea
          label="Опис"
          rows={4}
          maxLength={500}
          placeholder={reason === 'other' ? 'Щонайменше 5 символів' : 'Що саме не так (необов’язково)'}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {error && (
          <p role="alert" className="text-sm text-danger-fg">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Скасувати
          </Button>
          <Button type="submit" leftIcon={Flag} loading={saving}>
            Надіслати
          </Button>
        </div>
      </form>
    </Modal>
  )
}
