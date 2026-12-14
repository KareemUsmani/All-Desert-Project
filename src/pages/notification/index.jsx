import { Navigate } from 'react-router-dom'
import { getLoggedInUser } from '../../utils/getLoggedInUser'

// Public /notification link kept for old bookmarks. Every role has its own
// live notifications page, so send the visitor to the right one.
const notificationPathForRole = (role) => {
  if (role === 'admin') return '/admin/notifications'
  if (role === 'technician') return '/technician/notifications'
  return '/user/notifications'
}

function Notification() {
  if (!localStorage.getItem('token')) {
    return <Navigate to="/login" replace state={{ from: '/notification' }} />
  }

  const { role } = getLoggedInUser()
  return <Navigate to={notificationPathForRole(role)} replace />
}

export default Notification
