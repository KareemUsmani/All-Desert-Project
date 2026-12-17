import { useEffect, useRef, useState } from 'react'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const ALLOWED_EXTENSION = /\.(jpe?g|png|webp)$/i

const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function ProfileImageUpload({
  previewSrc = '',
  name = '',
  file = null,
  hasImage = false,
  disabled = false,
  onSelectFile,
  onRemove,
  inputId = 'profile-image-file',
  helperText = 'JPG, PNG or WEBP · Max 5MB',
  showAvatar = true,
}) {
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [previewSrc])

  // Allow choosing the same file again after removing or saving it.
  useEffect(() => {
    if (!file && inputRef.current) inputRef.current.value = ''
  }, [file])

  const acceptFile = (candidate) => {
    setError('')
    if (!candidate) return

    const typeAllowed = ALLOWED_TYPES.includes(candidate.type)
    const extensionAllowed = ALLOWED_EXTENSION.test(candidate.name || '')

    if (!typeAllowed || !extensionAllowed) {
      setError('Only JPG, PNG or WEBP images can be uploaded.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    if (candidate.size > MAX_IMAGE_SIZE) {
      setError('Image size must be 5MB or less.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    if (candidate.size === 0) {
      setError('The selected image is empty. Please choose another file.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    onSelectFile?.(candidate)
  }

  const handleRemove = () => {
    setError('')
    if (inputRef.current) inputRef.current.value = ''
    onRemove?.()
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragOver(false)
    if (disabled) return
    acceptFile(event.dataTransfer?.files?.[0])
  }

  const showImage = Boolean(previewSrc) && !imageFailed

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {showAvatar && (
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FBEBA0] text-xl font-bold text-[#7a6a2e] ring-2 ring-[#F7CF21]/50">
            {getInitials(name)}
            {showImage && (
              <img
                key={previewSrc}
                src={previewSrc}
                alt={name ? `${name} profile photo` : 'Profile photo'}
                className="absolute inset-0 h-full w-full object-cover"
                onError={() => setImageFailed(true)}
              />
            )}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div
            onDragOver={(event) => {
              if (disabled) return
              event.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`flex flex-col gap-3 rounded-xl border border-dashed px-4 py-3 transition sm:flex-row sm:items-center sm:justify-between ${
              dragOver
                ? 'border-[#F7CF21] bg-[#FFF9DE]'
                : 'border-gray-300 bg-gray-50'
            } ${disabled ? 'opacity-70' : ''}`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FBEBA0] text-lg text-[#7a6a2e]">
                <i className="ri-image-add-line" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">
                  Upload profile photo
                </p>
                <p className="mt-0.5 truncate text-xs text-gray-500">
                  {file ? file.name : helperText}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {hasImage && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={disabled}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-[#F7CF21] px-3.5 text-xs font-semibold text-gray-950 transition hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <i className="ri-upload-2-line" aria-hidden="true" />
                {file ? 'Change Photo' : 'Choose Photo'}
              </button>
            </div>
          </div>

          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            aria-label="Choose profile photo"
            tabIndex={-1}
            disabled={disabled}
            onChange={(event) => acceptFile(event.target.files?.[0])}
            className="sr-only"
          />

          {error && (
            <p className="mt-2 flex items-start gap-1.5 text-xs font-medium text-red-600">
              <i className="ri-error-warning-line mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfileImageUpload
