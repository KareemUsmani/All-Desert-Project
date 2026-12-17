import { getInitials, resolveImageUrl } from './userDashboardUtils'

function UserAvatar({ user, sizeClass = 'h-10 w-10 text-sm' }) {
  const src = resolveImageUrl(user?.image)
  const name = user?.username || ''

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FBEBA0]/70 font-bold text-[#7a6a2e] ${sizeClass}`}
    >
      {getInitials(name)}
      {src && (
        <img
          key={src}
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      )}
    </span>
  )
}

export default UserAvatar
