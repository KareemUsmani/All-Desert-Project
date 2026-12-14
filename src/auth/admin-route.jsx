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

// Only administrator accounts may open the /admin area. Everyone else is
// sent to the login screen with a short explanation instead of seeing
// "Access Denied" errors from the admin APIs.
function AdminRoute() {
  const location = useLocation()
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()

  if (!payload || isExpired || payload.role !== 'admin') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ adminRequired: true, from: location.pathname }}
      />
    )
  }

  return <Outlet />
}

export default AdminRoute
