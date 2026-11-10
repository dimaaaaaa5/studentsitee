import { Button } from './Button'
import { Modal } from './Modal'

/** Yes/no confirmation for destructive actions. */
export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Видалити', danger = true, children }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Скасувати
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  )
}
