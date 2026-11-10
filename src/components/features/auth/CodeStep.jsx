import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Button, OtpInput } from '@/components/ui'
import { DemoNotice } from '@/components/widgets/DemoNotice'

const RESEND_SECONDS = 30

/**
 * Shared "enter the code" step for registration and password recovery.
 * The demo code is displayed because no e-mail is actually sent.
 */
export function CodeStep({ email, demoCode, onVerify, onResend, onBack }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  const submit = async (e) => {
    e.preventDefault()
    if (code.length !== 6) return setError('Введіть 6 цифр коду.')
    setLoading(true)
    setError('')
    try {
      await onVerify(code)
    } catch (err) {
      setError(err.message)
      setCode('')
    } finally {
      setLoading(false)
    }
  }

  const resend = async () => {
    setError('')
    setCode('')
    await onResend()
    setCooldown(RESEND_SECONDS)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <p className="text-white/75">
        Ми б надіслали 6-значний код на <strong className="text-white">{email}</strong>.
      </p>
      {demoCode && (
        <DemoNotice title="Лист не надсилається">
          Це локальна демоверсія без сервера, тому код показано тут: <strong className="font-mono text-base tracking-widest">{demoCode}</strong>
        </DemoNotice>
      )}
      <OtpInput value={code} onChange={(v) => (setCode(v), setError(''))} error={error} autoFocus disabled={loading} />
      {error && (
        <p role="alert" className="text-sm text-danger-fg">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" fullWidth loading={loading} disabled={code.length !== 6}>
        Підтвердити
      </Button>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-white/70 hover:text-white">
          <ArrowLeft className="size-4" aria-hidden />
          Змінити пошту
        </button>
        <button type="button" onClick={resend} disabled={cooldown > 0} className="font-semibold text-white hover:underline disabled:font-normal disabled:text-white/50 disabled:no-underline">
          {cooldown > 0 ? `Надіслати ще раз (${cooldown} с)` : 'Надіслати ще раз'}
        </button>
      </div>
    </form>
  )
}
