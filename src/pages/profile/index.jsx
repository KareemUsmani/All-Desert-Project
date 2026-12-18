import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageBanner from '../../components/page-banner'
import EmptyState from '../../components/empty-state'
import axiosInstance from '../../utils/axiosInstance'
import { useCart } from '../../context/CartContext'
import { getApiError, resolveImageUrl } from '../../utils/productUtils'
import { getLoggedInUser } from '../../utils/getLoggedInUser'
import ProfileImageUpload from '../../components/profile-image-upload'
import personAvatar from '../../assets/person 1.webp'

const fields = [
  { label: 'Full Name', placeholder: 'Your full name', name: 'username' },
  { label: 'Nick Name', placeholder: 'Your nick name', name: 'nickName' },
  { label: 'Gender', placeholder: 'Male / Female / Other', name: 'gender' },
  { label: 'Country', placeholder: 'Country', name: 'country' },
  { label: 'Language', placeholder: 'English, Urdu...', name: 'language' },
  { label: 'Contact', placeholder: '+123 456 789', name: 'contact' },
]

const emptyForm = {
  username: '',
  nickName: '',
  gender: '',
  country: '',
  language: '',
  contact: '',
}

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

const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function Profile() {
  const navigate = useNavigate()
  const { clearCart } = useCart()
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()
  const isLoggedIn = Boolean(payload) && !isExpired

  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState('')
  const [imageFailed, setImageFailed] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [imagePreview, setImagePreview] = useState('')

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function loadProfile() {
    setLoading(true)
    setLoadError('')

    try {
      const response = await axiosInstance.get('/auth/profile')
      const user = response.data?.user
      if (!user) throw new Error('Profile not found.')

      setProfile(user)
      setForm({
        username: user.username || '',
        nickName: user.nickName || '',
        gender: user.gender || '',
        country: user.country || '',
        language: user.language || '',
        contact: user.contact || '',
      })
      setImageFile(null)
      setRemoveImage(false)
      setImageFailed(false)
    } catch (error) {
      console.error('Profile API error:', error)
      setLoadError(getApiError(error, 'Profile could not be loaded. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!imageFile) {
      setImagePreview('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(imageFile)
    setImagePreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [imageFile])

  useEffect(() => {
    if (isLoggedIn) loadProfile()
    else setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn])

  useEffect(() => {
    if (!deleteOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) setDeleteOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [deleteOpen, deleting])

  function updateField(name) {
    return (event) => {
      const value = event.target.value
      setForm((current) => ({ ...current, [name]: value }))
    }
  }

  async function handleSave() {
    setSaveError('')
    setNotice('')

    if (!form.username.trim()) {
      setSaveError('Full name is required.')
      return
    }

    setSaving(true)

    try {
      let response

      if (imageFile || removeImage) {
        const formData = new FormData()
        formData.append('username', form.username.trim())
        formData.append('nickName', form.nickName.trim())
        formData.append('gender', form.gender.trim())
        formData.append('country', form.country.trim())
        formData.append('language', form.language.trim())
        formData.append('contact', form.contact.trim())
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
          username: form.username.trim(),
          nickName: form.nickName.trim(),
          gender: form.gender.trim(),
          country: form.country.trim(),
          language: form.language.trim(),
          contact: form.contact.trim(),
        })
      }

      const updated = response.data?.user
      if (updated) {
        setProfile(updated)
        setForm({
          username: updated.username || '',
          nickName: updated.nickName || '',
          gender: updated.gender || '',
          country: updated.country || '',
          language: updated.language || '',
          contact: updated.contact || '',
        })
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

      setIsEditing(false)
      setNotice(response.data?.message || 'Profile updated successfully.')
    } catch (error) {
      console.error('Profile update error:', error)
      setSaveError(getApiError(error, 'Profile could not be saved. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteAccount(event) {
    event.preventDefault()
    setDeleteError('')

    if (!deletePassword) {
      setDeleteError('Please enter your password.')
      return
    }

    setDeleting(true)

    try {
      await axiosInstance.delete('/auth/account', { data: { password: deletePassword } })

      ;['token', 'user', 'authUser', 'currentUser'].forEach((key) => {
        localStorage.removeItem(key)
        sessionStorage.removeItem(key)
      })
      clearCart()
      setDeleteOpen(false)
      navigate('/', { replace: true })
    } catch (error) {
      console.error('Delete account error:', error)
      setDeleteError(getApiError(error, 'Account could not be deleted. Please try again.'))
    } finally {
      setDeleting(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <>
        <PageBanner title="Public Profile" />
        <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-2xl border border-gray-200 bg-white">
            <EmptyState
              title="Sign in to view your profile"
              description="Log in to manage your personal information and account settings."
              action={
                <Link
                  to="/login"
                  state={{ from: '/profile' }}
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

  const cachedUser = getLoggedInUser()
  const savedAvatarSource = profile?.image
    ? resolveImageUrl(profile.image)
    : cachedUser.avatar
      ? resolveImageUrl(cachedUser.avatar)
      : ''
  const avatarSource = imagePreview || (removeImage ? '' : savedAvatarSource)
  const displayName = profile?.username || form.username || 'Customer'

  return (
    <>
      <PageBanner title="Public Profile" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {loading ? (
            <div className="space-y-6">
              <div className="flex items-center gap-5">
                <div className="h-24 w-24 animate-pulse rounded-full bg-gray-100" />
                <div className="space-y-2">
                  <div className="h-5 w-48 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-56 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
              <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
                {fields.map((field) => (
                  <div key={field.name}>
                    <div className="mb-2 h-4 w-24 animate-pulse rounded bg-gray-100" />
                    <div className="h-12 w-full animate-pulse rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center">
              <i className="ri-error-warning-line text-3xl text-red-300" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-red-700">{loadError}</p>
              <button
                type="button"
                onClick={loadProfile}
                className="mt-4 inline-flex items-center gap-2 rounded bg-[#F7CF21] px-4 py-2 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
              >
                <i className="ri-refresh-line" aria-hidden="true" />
                Try Again
              </button>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-5">
                  {avatarSource && !imageFailed ? (
                    <img
                      src={avatarSource}
                      onError={() => setImageFailed(true)}
                      alt={profile?.username || 'Profile avatar'}
                      className="h-24 w-24 shrink-0 rounded-full border border-gray-200 object-cover"
                    />
                  ) : (
                    <img
                      src={personAvatar}
                      alt="Default avatar"
                      className="h-24 w-24 shrink-0 rounded-full border border-gray-200 object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <h2 className="truncate text-2xl font-semibold text-gray-950">
                      {profile?.username || 'Customer'}
                    </h2>
                    <p className="truncate text-sm text-gray-500">
                      {profile?.email || 'Add your email address'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={isEditing ? handleSave : () => { setIsEditing(true); setNotice(''); setSaveError('') }}
                  disabled={saving}
                  className="inline-flex shrink-0 items-center justify-center gap-3 self-start rounded bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70 sm:self-auto"
                >
                  {saving ? (
                    <>
                      <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                      Saving...
                    </>
                  ) : isEditing ? (
                    <>
                      Save Profile
                      <i className="ri-save-3-line" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Edit Profile
                      <i className="ri-arrow-right-line" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>

              {notice && (
                <p className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  <i className="ri-checkbox-circle-line" aria-hidden="true" />
                  {notice}
                </p>
              )}

              {saveError && (
                <p className="mt-5 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                  <i className="ri-error-warning-line" aria-hidden="true" />
                  {saveError}
                </p>
              )}

              {/* Profile photo upload while editing */}
              {isEditing && (
                <div className="mt-8 rounded-xl border border-gray-200 bg-white p-4">
                  <p className="mb-3 text-sm font-medium text-gray-700">Profile photo</p>
                  <ProfileImageUpload
                    previewSrc={avatarSource}
                    name={displayName}
                    file={imageFile}
                    hasImage={Boolean(avatarSource)}
                    disabled={saving}
                    inputId="public-profile-image"
                    showAvatar={false}
                    onSelectFile={(file) => {
                      setImageFile(file)
                      setRemoveImage(false)
                      setSaveError('')
                      setNotice('')
                    }}
                    onRemove={() => {
                      setImageFile(null)
                      setRemoveImage(true)
                      setSaveError('')
                      setNotice('')
                    }}
                  />
                  <p className="mt-2 text-xs text-gray-400">
                    Choose a photo from your device or drag and drop it here.
                  </p>
                </div>
              )}

              {/* Form */}
              <div className="mt-10 grid gap-x-8 gap-y-5 md:grid-cols-2">
                {fields.map((field) => (
                  <div key={field.name}>
                    <label htmlFor={`profile-${field.name}`} className="mb-2 block text-sm font-medium text-gray-700">
                      {field.label}
                    </label>
                    <input
                      id={`profile-${field.name}`}
                      name={field.name}
                      type="text"
                      value={form[field.name]}
                      onChange={updateField(field.name)}
                      placeholder={field.placeholder}
                      disabled={!isEditing}
                      className="h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30 disabled:cursor-not-allowed disabled:opacity-100"
                    />
                  </div>
                ))}
              </div>

              {isEditing && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded bg-[#F7CF21] px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {saving ? (
                      <>
                        <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="ri-save-3-line" aria-hidden="true" />
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false)
                      setSaveError('')
                      setImageFile(null)
                      setRemoveImage(false)
                      setForm({
                        username: profile?.username || '',
                        nickName: profile?.nickName || '',
                        gender: profile?.gender || '',
                        country: profile?.country || '',
                        language: profile?.language || '',
                        contact: profile?.contact || '',
                      })
                    }}
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                  >
                    Cancel
                  </button>
                </div>
              )}

              {/* Email */}
              <div className="mt-9">
                <h3 className="text-base font-semibold text-gray-900">My email Address</h3>
                <div className="mt-4 flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-950 text-lg text-[#F7CF21]">
                    <i className="ri-mail-line" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm text-gray-800">{profile?.email || 'No email added yet'}</p>
                    <p className="text-xs text-gray-400">
                      {profile?.createdAt ? `Member since ${formatDate(profile.createdAt)}` : 'Primary email'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="my-10 border-t-2 border-[#F7CF21]" />

              {/* Delete account */}
              <div>
                <h3 className="text-base font-semibold text-gray-900">Delete this account</h3>
                <p className="mt-3 text-sm text-gray-800">
                  Are you sure you want to delete your account? This permanently removes your profile, addresses
                  and order history.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDeletePassword('')
                    setDeleteError('')
                    setDeleteOpen(true)
                  }}
                  className="mt-5 inline-flex items-center gap-3 rounded bg-[#F7CF21] px-8 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
                >
                  Yes Delete My Account
                  <i className="ri-arrow-right-line" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {deleteOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={() => setDeleteOpen(false)}
              disabled={deleting}
              aria-label="Close delete account dialog"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#F7CF21] text-gray-950 transition hover:bg-[#F7CF21] disabled:opacity-50"
            >
              <i className="ri-close-line text-xl" aria-hidden="true" />
            </button>

            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-2xl text-red-600">
              <i className="ri-error-warning-line" aria-hidden="true" />
            </span>
            <h2 id="delete-account-title" className="mt-4 text-lg font-bold text-gray-950">
              Delete your account?
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-gray-600">
              This action cannot be undone. Enter your password to permanently delete your account.
            </p>

            <form onSubmit={handleDeleteAccount} className="mt-5 space-y-4">
              <div>
                <label htmlFor="delete-account-password" className="mb-1.5 block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  id="delete-account-password"
                  type="password"
                  value={deletePassword}
                  onChange={(event) => setDeletePassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={deleting}
                  className="h-12 w-full rounded border border-gray-200 bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30"
                />
              </div>

              {deleteError && (
                <p className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
                  {deleteError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteOpen(false)}
                  disabled={deleting}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleting}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {deleting ? (
                    <>
                      <i className="ri-loader-4-line animate-spin" aria-hidden="true" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="ri-delete-bin-6-line" aria-hidden="true" />
                      Delete Account
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Profile
