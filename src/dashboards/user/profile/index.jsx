import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import { getLoggedInUser } from '../../../utils/getLoggedInUser'
import UserAvatar from '../user-avatar'
import ProfileImageUpload from '../../../components/profile-image-upload'
import EmailChangeForm from '../../../components/email-change'
import {
  USER_NAV_ITEMS,
  formatDate,
  getApiError,
  resolveImageUrl,
} from '../userDashboardUtils'
import '../user-dashboard.css'

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500'

function UserProfile() {
  const [cachedUser] = useState(() => getLoggedInUser())
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [username, setUsername] = useState('')
  const [image, setImage] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  async function fetchProfile(silent = false) {
    if (!silent) setLoading(true)
    try {
      const response = await axiosInstance.get('/auth/profile')
      const user = response.data?.user || null
      setProfile(user)
      setUsername(user?.username || '')
      setImage(user?.image || '')
      setImageFile(null)
      setRemoveImage(false)
      setLoadError('')
    } catch (error) {
      console.error('Profile API Error:', error)
      setLoadError(getApiError(error, 'Profile load nahi ho saka. Please try again.'))
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [])

  async function handleSave(event) {
    event.preventDefault()

    if (!username.trim()) {
      setFormError('Username is required.')
      return
    }

    setSaving(true)
    setFormError('')
    setMessage('')

    try {
      let response

      if (imageFile || removeImage) {
        const formData = new FormData()
        formData.append('username', username.trim())
        if (imageFile) {
          formData.append('image', imageFile)
        } else {
          formData.append('image', '')
        }
        response = await axiosInstance.put('/auth/profile', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      } else {
        response = await axiosInstance.put('/auth/profile', {
          username: username.trim(),
        })
      }

      const updated = response.data?.user
      if (updated) {
        setProfile(updated)
        setUsername(updated.username || '')
        setImage(updated.image || '')
        setImageFile(null)
        setRemoveImage(false)

        try {
          const stored = JSON.parse(localStorage.getItem('user') || '{}')
          localStorage.setItem('user', JSON.stringify({ ...stored, ...updated }))
        } catch {
          localStorage.setItem('user', JSON.stringify(updated))
        }

        window.dispatchEvent(new CustomEvent('all-desert:profile-updated', { detail: updated }))
      }

      setMessage(response.data?.message || 'Profile updated successfully.')
    } catch (error) {
      console.error('Update profile error:', error)
      setFormError(getApiError(error, 'Profile update nahi ho saka.'))
    } finally {
      setSaving(false)
    }
  }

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

  const displayName = username || profile?.username || cachedUser.name || 'Customer'
  const savedImagePreview = removeImage ? '' : resolveImageUrl(image)
  const previewImage = imagePreview || savedImagePreview
  const hasImage = Boolean(previewImage)

  return (
    <DashboardShell
      panelTitle="Customer Panel"
      roleLabel="Customer"
      fallbackName="Customer"
      navItems={USER_NAV_ITEMS}
      searchPlaceholder="Search..."
    >
      <PageBanner title="My Profile" />

      <div className="mx-auto max-w-[64rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="user-list-card">
          <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEBA0] text-lg text-[#7a6a2e]">
              <i className="ri-user-3-line" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-gray-950">Profile Details</h2>
              <p className="mt-0.5 text-sm text-gray-500">
                Update the name and picture shown on your account.
              </p>
            </div>
          </div>

          <div className="px-5 py-5 sm:px-6">
            {loading ? (
              <div className="space-y-4">
                <div className="h-16 w-16 animate-pulse rounded-full bg-gray-100" />
                <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
                <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
              </div>
            ) : loadError ? (
              <div className="py-6 text-center">
                <p className="text-sm font-medium text-gray-700">{loadError}</p>
                <button
                  type="button"
                  onClick={() => fetchProfile()}
                  className="mt-3 text-sm font-semibold text-orange-500 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="flex items-center gap-4">
                  <UserAvatar
                    user={{ username: displayName, image: previewImage }}
                    sizeClass="h-16 w-16 text-lg"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {displayName}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {profile?.email || cachedUser.email || '—'}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                      <span className="rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet-600">
                        Customer
                      </span>
                      <span>Joined {formatDate(profile?.createdAt)}</span>
                      {profile?.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-600">
                          <i className="ri-verified-badge-line" aria-hidden="true" />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="user-username"
                      className="mb-1.5 block text-sm font-medium text-gray-700"
                    >
                      Username
                    </label>
                    <input
                      id="user-username"
                      value={username}
                      onChange={(event) => {
                        setUsername(event.target.value)
                        setFormError('')
                        setMessage('')
                      }}
                      placeholder="Your name"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-medium text-gray-700">
                      Profile photo
                    </span>
                    <ProfileImageUpload
                      previewSrc={previewImage}
                      name={displayName}
                      file={imageFile}
                      hasImage={hasImage}
                      disabled={saving}
                      inputId="user-profile-image"
                      showAvatar={false}
                      onSelectFile={(file) => {
                        setImageFile(file)
                        setRemoveImage(false)
                        setFormError('')
                        setMessage('')
                      }}
                      onRemove={() => {
                        setImageFile(null)
                        setRemoveImage(true)
                        setFormError('')
                        setMessage('')
                      }}
                    />
                    <p className="mt-1.5 text-xs text-gray-400">
                      Choose a photo from your device or drag and drop it here.
                    </p>
                  </div>
                </div>

                {formError && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    {formError}
                  </p>
                )}
                {message && (
                  <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                    {message}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Link
                    to="/user/dashboard"
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    Back to Dashboard
                  </Link>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {saving ? (
                      <>
                        <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="ri-check-line" aria-hidden="true" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        <section className="user-list-card">
          <div className="flex items-start gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEBA0] text-lg text-[#7a6a2e]">
              <i className="ri-mail-check-line" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-gray-950">Email Address</h2>
              <p className="mt-0.5 text-sm text-gray-500">
                Change your login email. We&apos;ll send a verification code to the new address.
              </p>
            </div>
          </div>

          <div className="px-5 py-5 sm:px-6">
            <EmailChangeForm
              currentEmail={profile?.email || cachedUser.email || ''}
              pendingEmail={profile?.pendingEmail || ''}
              inputClass={inputClass}
              onChanged={handleEmailChanged}
            />
          </div>
        </section>

        <section className="user-list-card">
          <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
            <h2 className="text-base font-semibold text-gray-950">Account Information</h2>
            <p className="mt-0.5 text-sm text-gray-500">
              Details linked to your All Desert account.
            </p>
          </div>

          <dl className="divide-y divide-gray-100">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <dt className="text-sm text-gray-500">Username</dt>
              <dd className="text-sm font-medium text-gray-900">
                {profile?.username || cachedUser.name || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <dt className="text-sm text-gray-500">Email</dt>
              <dd className="text-sm font-medium text-gray-900">
                {profile?.email || cachedUser.email || '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <dt className="text-sm text-gray-500">Account type</dt>
              <dd>
                <span className="inline-flex rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600">
                  Customer
                </span>
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <dt className="text-sm text-gray-500">Joined</dt>
              <dd className="text-sm font-medium text-gray-900">
                {formatDate(profile?.createdAt)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <dt className="text-sm text-gray-500">Email status</dt>
              <dd>
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                    profile?.isVerified
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {profile?.isVerified ? 'Verified' : 'Not verified'}
                </span>
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </DashboardShell>
  )
}

export default UserProfile
