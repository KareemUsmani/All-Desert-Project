import { useState } from 'react'
import PageBanner from '../../components/page-banner'
import { getLoggedInUser } from '../../utils/getLoggedInUser'
import personAvatar from '../../assets/person 1.png'

const fields = [
  { label: 'Full Name', placeholder: 'Your First Name', name: 'fullName' },
  { label: 'Nick Name', placeholder: 'Your First Name', name: 'nickName' },
  { label: 'Gender', placeholder: 'Your First Name', name: 'gender' },
  { label: 'Country', placeholder: 'Your First Name', name: 'country' },
  { label: 'Language', placeholder: 'Your First Name', name: 'language' },
  { label: 'Contact', placeholder: '+123 456 789', name: 'contact' },
]

function Profile() {
  const [user] = useState(() => getLoggedInUser())
  const [isEditing, setIsEditing] = useState(false)

  return (
    <>
      <PageBanner title="Public Profile" />

      <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {/* Header */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-5">
              <img
                src={user.avatar || personAvatar}
                alt=""
                className="h-24 w-24 shrink-0 rounded-full border border-gray-200 object-cover"
              />
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-semibold text-gray-950">{user.name}</h2>
                <p className="truncate text-sm text-gray-500">{user.email || 'Add your email address'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsEditing((editing) => !editing)}
              className="inline-flex shrink-0 items-center justify-center gap-3 self-start rounded bg-[#F7CF21] px-5 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400 sm:self-auto"
            >
              {isEditing ? 'Save Profile' : 'Edit Profile'}
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </button>
          </div>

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
                  placeholder={field.placeholder}
                  disabled={!isEditing}
                  defaultValue={
                    field.name === 'fullName'
                      ? user.name
                      : field.name === 'contact'
                        ? ''
                        : field.name === 'nickName'
                          ? user.firstName
                          : ''
                  }
                  className="h-12 w-full rounded border border-transparent bg-[#F6F6F6] px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#F7CF21] focus:bg-white focus:ring-2 focus:ring-[#F7CF21]/30 disabled:cursor-not-allowed disabled:opacity-100"
                />
              </div>
            ))}
          </div>

          {/* Email */}
          <div className="mt-9">
            <h3 className="text-base font-semibold text-gray-900">My email Address</h3>
            <div className="mt-4 flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-950 text-lg text-[#F7CF21]">
                <i className="ri-mail-line" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm text-gray-800">{user.email || 'No email added yet'}</p>
                <p className="text-xs text-gray-400">1 month ago</p>
              </div>
            </div>
          </div>

          <div className="my-10 border-t-2 border-[#F7CF21]" />

          {/* Delete account */}
          <div>
            <h3 className="text-base font-semibold text-gray-900">Delete this account</h3>
            <p className="mt-3 text-sm text-gray-800">Are you sure you want to delete your account?</p>
            <button
              type="button"
              className="mt-5 inline-flex items-center gap-3 rounded bg-[#F7CF21] px-8 py-3 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
            >
              Yes Delete My Account
              <i className="ri-arrow-right-line" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Profile
