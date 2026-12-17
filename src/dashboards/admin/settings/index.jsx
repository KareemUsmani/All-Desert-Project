import { useEffect, useState } from 'react'
import DashboardShell from '../../../components/dashboard-shell'
import PageBanner from '../../../components/page-banner'
import axiosInstance from '../../../utils/axiosInstance'
import ProfileImageUpload from '../../../components/profile-image-upload'
import EmailChangeForm from '../../../components/email-change'
import '../admin-list.css'

const navItems = [
  { label: 'Overview', icon: 'ri-dashboard-3-line', to: '/admin/dashboard' },
  { label: 'Users', icon: 'ri-group-line', to: '/admin/users' },
  { label: 'Technicians', icon: 'ri-user-settings-line', to: '/admin/technicians' },
  { label: 'Products', icon: 'ri-store-3-line', to: '/admin/products' },
  { label: 'Orders', icon: 'ri-shopping-bag-3-line', to: '/admin/orders' },
  { label: 'Bookings', icon: 'ri-calendar-check-line', to: '/admin/bookings' },
  { label: 'Revenue', icon: 'ri-line-chart-line', to: '/admin/revenue' },
  { label: 'Messages', icon: 'ri-mail-line', to: '/admin/messages' },
  { label: 'Reviews', icon: 'ri-star-line', to: '/admin/reviews' },
  { label: 'Bidding', icon: 'ri-hammer-line', to: '/admin/bidding' },
]

const inputClass =
  'h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:ring-4 focus:ring-[#F7CF21]/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-500'

const getApiError = (error, fallback) => {
  const status = error.response?.status
  if (status === 401 || status === 403) {
    return 'Please sign in as an admin to update settings.'
  }
  return error.response?.data?.message || fallback
}

const formatDate = (value) => {
  if (!value) return 'â€”'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'â€”'
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'https://all-desert-appliance-production-c8b594d4.up.railway.app/api').replace(/\/api\/?$/i, '')

const resolveImageUrl = (image) => {
  const value = (image || '').trim()
  if (!value) return ''
  if (/^(https?:|data:|blob:)/i.test(value)) return value
  if (value.startsWith('/uploads/') || value.startsWith('uploads/')) {
    return `${API_ORIGIN}/${value.replace(/^\/+/, '')}`
  }
  if (value.startsWith('/')) return value
  return `${API_ORIGIN}/uploads/${value.replace(/^\/+/, '')}`
}

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'A'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function SettingsCard({ icon, title, description, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-gray-100 px-6 py-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FBEBA0] text-lg text-[#7a6a2e]">
          <i className={`${icon} text-lg`} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-gray-950">{title}</h2>
          <p className="mt-0.5 text-sm text-gray-500">{description}</p>
        </div>
      </div>
      <div className="px-6 py-5">{children}</div>
    </section>
  )
}

function AdminSettings() {
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [username, setUsername] = useState('')
  const [image, setImage] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [profileFormError, setProfileFormError] = useState('')

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  useEffect(() => {
    let active = true

    async function fetchProfile() {
      setProfileLoading(true)
      try {
        const response = await axiosInstance.get('/auth/profile')
        if (!active) return

        const user = response.data?.user || null
        setProfile(user)
        setUsername(user?.username || '')
        setImage(user?.image || '')
        setImageFile(null)
        setRemoveImage(false)
        setProfileError('')
      } catch (error) {
        if (!active) return
        console.error('Profile API error:', error)
        setProfileError(getApiError(error, 'Profile load nahi ho saka.'))
      } finally {
        if (active) setProfileLoading(false)
      }
    }

    fetchProfile()

    return () => {
      active = false
    }
  }, [])

  async function handleProfileSave(event) {
    event.preventDefault()

    if (!username.trim()) {
      setProfileFormError('Username is required.')
      return
    }

    setSavingProfile(true)
    setProfileFormError('')
    setProfileMessage('')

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
      setProfile(updated)
      setImage(updated?.image || '')
      setImageFile(null)
      setRemoveImage(false)
      setProfileMessage(response.data?.message || 'Profile updated successfully.')

      if (updated) {
        try {
          const stored = JSON.parse(localStorage.getItem('user') || '{}')
          localStorage.setItem('user', JSON.stringify({ ...stored, ...updated }))
        } catch {
          localStorage.setItem('user', JSON.stringify(updated))
        }

        window.dispatchEvent(new CustomEvent('all-desert:profile-updated', { detail: updated }))
      }
    } catch (error) {
      console.error('Update profile error:', error)
      setProfileFormError(getApiError(error, 'Profile update nahi ho saka.'))
    } finally {
      setSavingProfile(false)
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

  async function handlePasswordChange(event) {
    event.preventDefault()

    setPasswordError('')
    setPasswordMessage('')

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required.')
      return
    }

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.')
      return
    }

    setSavingPassword(true)

    try {
      const response = await axiosInstance.put('/auth/change-password', {
        currentPassword,
        newPassword,
      })

      setPasswordMessage(response.data?.message || 'Password updated successfully.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error) {
      console.error('Change password error:', error)
      setPasswordError(getApiError(error, 'Password update nahi ho saka.'))
    } finally {
      setSavingPassword(false)
    }
  }

  const savedAvatarSrc = removeImage ? '' : resolveImageUrl(image || profile?.image)
  const avatarSrc = imagePreview || savedAvatarSrc
  const displayName = username || profile?.username || 'Admin'

  return (
    <DashboardShell
      panelTitle="Admin Panel"
      roleLabel="Administrator"
      fallbackName="Admin"
      navItems={navItems}
      searchPlaceholder="Search..."
    >
      <PageBanner title="Settings" />

      <div className="mx-auto max-w-[64rem] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <SettingsCard
          icon="ri-user-3-line"
          title="Admin Profile"
          description="Update the name and picture shown on your admin account."
        >
          {profileLoading ? (
            <div className="space-y-3">
              <div className="h-16 w-16 animate-pulse rounded-full bg-gray-100" />
              <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
              <div className="h-11 animate-pulse rounded-lg bg-gray-100" />
            </div>
          ) : profileError ? (
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">{profileError}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-semibold text-orange-500 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F7CF21] text-lg font-bold text-gray-950">
                  {getInitials(displayName)}
                  {avatarSrc && (
                    <img
                      key={avatarSrc}
                      src={avatarSrc}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none'
                      }}
                    />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">{displayName}</p>
                  <p className="truncate text-xs text-gray-500">{profile?.email || 'â€”'}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                    <span className="rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-violet-600">
                      {profile?.role === 'admin' ? 'Administrator' : profile?.role || 'Admin'}
                    </span>
                    <span>Joined {formatDate(profile?.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="admin-username" className="mb-1.5 block text-sm font-medium text-gray-700">
                    Username
                  </label>
                  <input
                    id="admin-username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Admin"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-gray-700">
                    Profile photo
                  </span>
                  <ProfileImageUpload
                    previewSrc={avatarSrc}
                    name={displayName}
                    file={imageFile}
                    hasImage={Boolean(avatarSrc)}
                    disabled={savingProfile}
                    inputId="admin-profile-image"
                    showAvatar={false}
                    onSelectFile={(file) => {
                      setImageFile(file)
                      setRemoveImage(false)
                      setProfileFormError('')
                      setProfileMessage('')
                    }}
                    onRemove={() => {
                      setImageFile(null)
                      setRemoveImage(true)
                      setProfileFormError('')
                      setProfileMessage('')
                    }}
                  />
                  <p className="mt-1.5 text-xs text-gray-400">
                    Choose a photo from your device or drag and drop it here.
                  </p>
                </div>
              </div>

              {profileFormError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {profileFormError}
                </p>
              )}
              {profileMessage && (
                <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  {profileMessage}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {savingProfile ? (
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
        </SettingsCard>

        <SettingsCard
          icon="ri-mail-check-line"
          title="Email Address"
          description="Change the email used to sign in to your admin account. A verification code will be sent to the new address."
        >
          <EmailChangeForm
            currentEmail={profile?.email || ''}
            pendingEmail={profile?.pendingEmail || ''}
            inputClass={inputClass}
            onChanged={handleEmailChanged}
          />
        </SettingsCard>

        <SettingsCard
          icon="ri-lock-password-line"
          title="Change Password"
          description="Keep your admin account secure with a strong password."
        >
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="current-password"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Current password
                </label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter current password"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="new-admin-password"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  New password
                </label>
                <input
                  id="new-admin-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-admin-password"
                  className="mb-1.5 block text-sm font-medium text-gray-700"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-admin-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter new password"
                  className={inputClass}
                />
              </div>
            </div>

            {passwordError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{passwordError}</p>
            )}
            {passwordMessage && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {passwordMessage}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#F7CF21] px-5 text-sm font-semibold text-gray-950 transition hover:bg-[#e7c01a] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {savingPassword ? (
                  <>
                    <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="ri-shield-check-line" aria-hidden="true" />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </SettingsCard>
      </div>
    </DashboardShell>
  )
}

export default AdminSettings
