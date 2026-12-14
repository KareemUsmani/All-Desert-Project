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

// Only technician accounts may open the /technician area. Everyone else is
// sent to the login screen instead of seeing "Access Denied" API errors.
function TechnicianRoute() {
  const location = useLocation()
  const payload = readTokenPayload()
  const isExpired = Boolean(payload?.exp) && payload.exp * 1000 < Date.now()

  if (!payload || isExpired || payload.role !== 'technician') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ technicianRequired: true, from: location.pathname }}
      />
    )
  }

  return <Outlet />
}

export default TechnicianRoute
