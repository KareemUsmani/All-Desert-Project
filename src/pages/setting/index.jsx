import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import EmptyState from '../../components/empty-state'
import axiosInstance from '../../utils/axiosInstance'
import { getApiError } from '../../utils/productUtils'
import EmailChangeForm from '../../components/email-change'

const inputClass =
  'h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30 disabled:cursor-not-allowed disabled:opacity-60'

const readTokenPayload = () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return null
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return null
  }
}

function Setting() {
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isLoggedIn = Boolean(payload) && !isExpired

  const [profile, setProfile] = useState(null)
  const [offers, setOffers] = useState(true)
  const [loadingProfile, setLoadingProfile] = useState(true)
  const [savingOffers, setSavingOffers] = useState(false)
  const [offersError, setOffersError] = useState('')

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPasswords, setShowPasswords] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      setLoadingProfile(false)
      return undefined
    }

    let active = true

    async function loadPreferences() {
      try {
        const response = await axiosInstance.get('/auth/profile')
        if (!active) return
        setProfile(response.data?.user || null)
        setOffers(response.data?.user?.preferences?.offers !== false)
      } catch (error) {
        if (!active) return
        console.error('Settings load error:', error)
        setOffersError(getApiError(error, 'Preferences could not be loaded.'))
      } finally {
        if (active) setLoadingProfile(false)
      }
    }

    loadPreferences()

    return () => {
      active = false
    }
  }, [isLoggedIn])

  function handleEmailChanged(updated) {
    if (!updated) return
    setProfile((current) => ({ ...(current || {}), ...updated }))

    try {
      const stored = JSON.parse(localStorage.getItem('user') || '{}')
      localStorage.setItem('user', JSON.stringify({ ...stored, ...updated }))
    } catch {
      localStorage.setItem('user', JSON.stringify(updated))
    }

    window.dispatchEvent(new CustomEvent('all-desert:profile-updated', { detail: updated }))
  }

  function updateField(field) {
    return (event) => {
      setForm((current) => ({ ...current, [field]: event.target.value }))
      setFormError('')
      setSuccess('')
    }
  }

  async function handleToggleOffers() {
    if (savingOffers) return

    const nextValue = !offers
    setOffers(nextValue)
    setSavingOffers(true)
    setOffersError('')

    try {
      const response = await axiosInstance.put('/auth/profile', {
        preferences: { offers: nextValue },
      })
      const savedValue = response.data?.user?.preferences?.offers
      if (typeof savedValue === 'boolean' && savedValue !== nextValue) {
        setOffers(savedValue)
      }

      try {
        const stored = JSON.parse(localStorage.getItem('user') || '{}')
        localStorage.setItem(
          'user',
          JSON.stringify({
            ...stored,
            preferences: { ...(stored.preferences || {}), offers: nextValue },
          })
        )
      } catch {
        // Local cache is optional; the backend has saved the preference.
      }
    } catch (error) {
      console.error('Update preferences error:', error)
      setOffers(!nextValue)
      setOffersError(getApiError(error, 'Preference could not be saved. Please try again.'))
    } finally {
      setSavingOffers(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setSuccess('')

    const { currentPassword, newPassword, confirmPassword } = form

    if (!currentPassword || !newPassword || !confirmPassword) {
      setFormError('Please fill in all password fields.')
      return
    }

    if (newPassword.length < 8) {
      setFormError('New password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setFormError('New password and confirmation do not match.')
      return
    }

    if (newPassword === currentPassword) {
      setFormError('New password must be different from the current password.')
      return
    }

    setSubmitting(true)

    try {
      await axiosInstance.put('/auth/change-password', { currentPassword, newPassword })
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setSuccess('Password updated successfully.')
    } catch (error) {
      console.error('Change password error:', error)
      const message = error.response?.data?.message
      setFormError(
        error.response?.status === 401 || error.response?.status === 403
          ? 'Please sign in to continue.'
          : message || 'Password could not be updated. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <>
        <PageBanner title="Settings" />
        <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white">
            <EmptyState
              title="Sign in to manage settings"
              description="Log in to change your password and communication preferences."
              action={
                <Link
                  to="/login"
                  state={{ from: '/setting' }}
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a]"
                >
                  Sign In
                </Link>
              }
            />
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <PageBanner title="Settings" />

      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl">
          <h2 className="text-lg font-semibold text-gray-950">Email Address</h2>
          <p className="mt-1 text-sm text-gray-500">
            Change the email linked to your account. We&apos;ll send a verification code to the new address.
          </p>
          <div className="mt-5">
            {loadingProfile ? (
              <div className="space-y-3">
                <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
                <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
              </div>
            ) : (
              <EmailChangeForm
                currentEmail={profile?.email || ''}
                pendingEmail={profile?.pendingEmail || ''}
                inputClass={inputClass}
                onChanged={handleEmailChanged}
              />
            )}
          </div>

          <div className="my-10 border-t border-gray-200" />

          <h2 className="text-lg font-semibold text-gray-950">Change Password</h2>
          <p className="mt-1 text-sm text-gray-500">
            Enter your current password and choose a new one (minimum 8 characters).
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
            <div>
              <label htmlFor="current-password" className="mb-2 block text-sm font-medium text-gray-700">
                Current Password
              </label>
              <input
                id="current-password"
                type={showPasswords ? 'text' : 'password'}
                value={form.currentPassword}
                onChange={updateField('currentPassword')}
                placeholder="Enter current password"
                autoComplete="current-password"
                disabled={submitting}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-gray-700">
                New Password
              </label>
              <input
                id="new-password"
                type={showPasswords ? 'text' : 'password'}
                value={form.newPassword}
                onChange={updateField('newPassword')}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                disabled={submitting}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-gray-700">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type={showPasswords ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={updateField('confirmPassword')}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                disabled={submitting}
                className={inputClass}
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(event) => setShowPasswords(event.target.checked)}
                className="h-4 w-4 accent-[#F7CF21]"
              />
              Show passwords
            </label>

            {formError && (
              <p className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                {formError}
              </p>
            )}

            {success && (
              <p className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                <i className="ri-checkbox-circle-line mt-0.5" aria-hidden="true" />
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-3 rounded bg-[#F7CF21] px-7 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                  Updating...
                </>
              ) : (
                <>
                  Update Password
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="my-10 border-t border-gray-200" />

          <h2 className="text-lg font-semibold text-gray-950">Communication Preferences</h2>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">Special communications &amp; offers</p>
              <p className="mt-0.5 text-xs text-gray-500">
                Receive updates about deals, new arrivals and seasonal offers.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={offers}
              aria-label="Toggle special communications and offers"
              onClick={handleToggleOffers}
              disabled={loadingProfile || savingOffers}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                offers ? 'bg-gray-950' : 'bg-gray-300'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-[#F7CF21] transition-transform ${
                  offers ? 'translate-x-6' : 'translate-x-1 bg-white'
                }`}
              />
            </button>
          </div>

          {offersError && (
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
              {offersError}
            </p>
          )}
        </div>
      </div>
    </>
  )
}

export default Setting
