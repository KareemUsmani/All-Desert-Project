import { Navigate, Outlet, useLocation } from 'react-router-dom'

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

// Only customer accounts may open the /user area. Guests and other roles are
// sent to the login screen instead of seeing "Access Denied" API errors.
function UserRoute() {
  const location = useLocation()
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()

  if (!payload || isExpired || payload.role !== 'user') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ userRequired: true, from: location.pathname }}
      />
    )
  }

  return <Outlet />
}

export default UserRoute
