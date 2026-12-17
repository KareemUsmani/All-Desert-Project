import { useEffect, useId, useState } from 'react'
import axiosInstance from '../../utils/axiosInstance'

const defaultInputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500'

const buttonClass =
  'inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70'

const getErrorMessage = (error, fallback) => {
  if (error.response?.status === 401) {
    return 'Session expired. Please sign in again.'
  }
  return error.response?.data?.message || error.message || fallback
}

function EmailChangeForm({
  currentEmail = '',
  pendingEmail: initialPendingEmail = '',
  inputClass = defaultInputClass,
  onChanged,
}) {
  const idPrefix = useId()
  const [step, setStep] = useState(initialPendingEmail ? 'verify' : 'request')
  const [newEmail, setNewEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [pendingEmail, setPendingEmail] = useState(initialPendingEmail || '')
  const [cooldown, setCooldown] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (initialPendingEmail) {
      setPendingEmail((current) => current || initialPendingEmail)
      setStep('verify')
    }
  }, [initialPendingEmail])

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = window.setTimeout(() => {
      setCooldown((current) => Math.max(0, current - 1))
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  async function handleRequest(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    const trimmedEmail = newEmail.trim().toLowerCase()

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid new email address.')
      return
    }

    if (currentEmail && trimmedEmail === currentEmail.trim().toLowerCase()) {
      setError('New email must be different from your current email.')
      return
    }

    if (!password) {
      setError('Please enter your current password.')
      return
    }

    setSubmitting(true)

    try {
      const response = await axiosInstance.post('/auth/change-email/request', {
        newEmail: trimmedEmail,
        password,
      })

      const data = response.data || {}
      setPendingEmail(data.pendingEmail || trimmedEmail)
      setStep('verify')
      setPassword('')
      setNewEmail('')
      setOtp('')
      setCooldown(Number(data.cooldownSeconds) || 60)
      setNotice(
        data.message ||
          `Verification code sent to ${data.pendingEmail || trimmedEmail}.`
      )
    } catch (requestError) {
      console.error('Request email change error:', requestError)
      setError(getErrorMessage(requestError, 'Email change request failed. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerify(event) {
    event.preventDefault()
    setError('')
    setNotice('')

    const trimmedOtp = otp.trim()

    if (!/^\d{6}$/.test(trimmedOtp)) {
      setError('Please enter the 6-digit verification code.')
      return
    }

    setSubmitting(true)

    try {
      const response = await axiosInstance.post('/auth/change-email/verify', {
        otp: trimmedOtp,
      })

      const data = response.data || {}
      const updatedUser = data.user
      const token = data.token

      if (token) {
        localStorage.setItem('token', token)
      }

      if (updatedUser) {
        for (const key of ['user', 'authUser', 'currentUser']) {
          const stored = localStorage.getItem(key) || sessionStorage.getItem(key)
          if (!stored) continue
          try {
            const parsed = JSON.parse(stored)
            const merged = JSON.stringify({
              ...(parsed.user || parsed),
              ...updatedUser,
            })
            if (localStorage.getItem(key)) localStorage.setItem(key, merged)
            if (sessionStorage.getItem(key)) sessionStorage.setItem(key, merged)
          } catch {
            // Ignore invalid local cache entries.
          }
        }
        if (!localStorage.getItem('user')) {
          localStorage.setItem('user', JSON.stringify(updatedUser))
        }
      }

      if (typeof onChanged === 'function') {
        onChanged(updatedUser, token)
      }

      const confirmedEmail = updatedUser?.email || pendingEmail
      setStep('request')
      setPendingEmail('')
      setOtp('')
      setCooldown(0)
      setNotice(`Email updated successfully to ${confirmedEmail}.`)
    } catch (verifyError) {
      console.error('Verify email change error:', verifyError)
      setError(getErrorMessage(verifyError, 'Email change verification failed. Please try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    if (cooldown > 0 || resending) return
    setError('')
    setNotice('')
    setResending(true)

    try {
      const response = await axiosInstance.post('/auth/change-email/resend')
      const data = response.data || {}
      setCooldown(Number(data.cooldownSeconds) || 60)
      if (data.pendingEmail) setPendingEmail(data.pendingEmail)
      setOtp('')
      setNotice(
        data.message || `Verification code resent to ${data.pendingEmail || pendingEmail}.`
      )
    } catch (resendError) {
      console.error('Resend email change OTP error:', resendError)
      const retryAfter = Number(resendError.response?.data?.retryAfterSeconds)
      if (retryAfter > 0) setCooldown(retryAfter)
      setError(getErrorMessage(resendError, 'Could not resend verification code. Please try again.'))
    } finally {
      setResending(false)
    }
  }

  async function handleCancel() {
    if (cancelling) return
    setError('')
    setNotice('')
    setCancelling(true)

    try {
      await axiosInstance.post('/auth/change-email/cancel')
      setStep('request')
      setPendingEmail('')
      setOtp('')
      setCooldown(0)
      setNotice('Email change request cancelled. Your current email is unchanged.')
    } catch (cancelError) {
      console.error('Cancel email change error:', cancelError)
      setError(getErrorMessage(cancelError, 'Could not cancel email change request.'))
    } finally {
      setCancelling(false)
    }
  }

  const busy = submitting || resending || cancelling

  if (step === 'verify') {
    return (
      <form onSubmit={handleVerify} className="space-y-4" noValidate>
        <div className="rounded-xl border border-[#F7CF21]/50 bg-[#FFF9DE]/70 px-4 py-3 text-sm leading-6 text-gray-700">
          A 6-digit verification code was sent to{' '}
          <strong className="break-all font-semibold text-gray-950">{pendingEmail}</strong>.
          Your current email <span className="break-all">{currentEmail || '—'}</span> stays
          active until you verify the new address.
        </div>

        <div className="max-w-xs">
          <label
            htmlFor={`${idPrefix}-otp`}
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Verification code
          </label>
          <input
            id={`${idPrefix}-otp`}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
              setError('')
              if (notice && !notice.includes('sent')) setNotice('')
            }}
            placeholder="000000"
            disabled={submitting || cancelling}
            className={`${inputClass} text-center text-xl font-bold tracking-[0.4em]`}
          />
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
            {error}
          </p>
        )}

        {notice && (
          <p role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
            {notice}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy || otp.trim().length !== 6}
            className={buttonClass}
          >
            {submitting ? (
              <>
                <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                Verifying...
              </>
            ) : (
              <>
                <i className="ri-shield-check-line" aria-hidden="true" />
                Verify &amp; update email
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={busy || cooldown > 0}
            className="inline-flex h-11 items-center justify-center rounded-lg px-2 text-sm font-semibold text-[#8a7617] transition hover:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60"
          >
            {resending
              ? 'Sending...'
              : cooldown > 0
                ? `Resend code in ${cooldown}s`
                : 'Resend code'}
          </button>

          <button
            type="button"
            onClick={handleCancel}
            disabled={busy}
            className="inline-flex h-11 items-center justify-center rounded-lg px-2 text-sm font-medium text-gray-500 transition hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelling ? 'Cancelling...' : 'Cancel'}
          </button>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={handleRequest} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${idPrefix}-new-email`}
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            New email address
          </label>
          <input
            id={`${idPrefix}-new-email`}
            type="email"
            autoComplete="email"
            value={newEmail}
            onChange={(event) => {
              setNewEmail(event.target.value)
              setError('')
              setNotice('')
            }}
            placeholder="new@example.com"
            disabled={submitting}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-password`}
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Current password
          </label>
          <input
            id={`${idPrefix}-password`}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setError('')
              setNotice('')
            }}
            placeholder="Confirm it's you"
            disabled={submitting}
            className={inputClass}
          />
        </div>
      </div>

      <p className="text-xs leading-5 text-gray-400">
        We will send a 6-digit verification code to your new email address. Your current
        email stays active until the new address is verified.
      </p>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
          <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
          {error}
        </p>
      )}

      {notice && (
        <p role="status" className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
          {notice}
        </p>
      )}

      <button type="submit" disabled={submitting} className={buttonClass}>
        {submitting ? (
          <>
            <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
            Sending code...
          </>
        ) : (
          <>
            <i className="ri-mail-send-line" aria-hidden="true" />
            Send verification code
          </>
        )}
      </button>
    </form>
  )
}

export default EmailChangeForm
