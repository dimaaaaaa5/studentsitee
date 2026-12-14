import { useState } from 'react'
import { ConfirmDialog, Textarea } from '@/components/ui'
import { blockUser } from '@/services/adminService'

/** Asks for a reason and blocks the student (staff only). */
export function BlockUserDialog({ student, open, onClose, onBlocked }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')

  return (
    <ConfirmDialog
      open={open}
      onClose={() => {
        setError('')
        onClose()
      }}
      onConfirm={async () => {
        try {
          await blockUser(student.id, reason)
          setReason('')
          onBlocked?.()
          onClose()
        } catch (err) {
          setError(err.message)
        }
      }}
      title={`Заблокувати ${student?.fullName ?? 'студента'}?`}
      description="Студент не зможе увійти на сайт, а його профіль показуватиметься як заблокований. Розблокувати можна будь-коли в «Чорному списку»."
      confirmLabel="Заблокувати"
    >
      <Textarea label="Причина" rows={2} maxLength={300} placeholder="Наприклад, спам у повідомленнях" value={reason} onChange={(e) => setReason(e.target.value)} hint="Студент побачить її під час спроби входу." />
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger-fg">
          {error}
        </p>
      )}
    </ConfirmDialog>
  )
}
