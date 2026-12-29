import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useParams,
  useLocation
} from 'react-router-dom'

import AppLayout from './layouts/AppLayout'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Donors from './pages/Donors'
import BloodRequests from './pages/BloodRequests'
import Matching from './pages/Matching'
import Analytics from './pages/Analytics'
import PortalOverview from './pages/PortalOverview'
import Inventory from './pages/Inventory'
import Geography from './pages/Geography'
import Organs from './pages/Organs'
import Notifications from './pages/Notifications'

import {
  DonorProfile,
  DonorNotifications
} from './pages/DonorPortal'

import './App.css'


function PortalHome() {

  const { role } = useParams()

  if (role === 'admin') return <Dashboard />

  if (role === 'donor' || role === 'hospital') {
    return <PortalOverview />
  }

  return <Navigate to="/" replace />
}


function DemoPage({ roles, children }) {

  const { role } = useParams()

  return roles.includes(role)
    ? children
    : <Navigate to="/" replace />
}


function LegacyRedirect({to}) {
  const {search,hash}=useLocation()
  return <Navigate to={{pathname:to,search,hash}} replace/>
}

function NotificationPage() {

  const { role } = useParams()

  if (role === 'donor') {
    return <DonorNotifications />
  }

  if (role === 'admin' || role === 'hospital') {
    return <Notifications />
  }

  return <Navigate to="/" replace />
}

export default function App() {

  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Landing />} />

        <Route
          path="/portal/:role"
          element={<AppLayout />}
        >

          <Route index element={<PortalHome />} />

          <Route
            path="profile"
            element={
              <DemoPage roles={['donor']}>
                <DonorProfile />
              </DemoPage>
            }
          />

          <Route
            path="notifications"
            element={<NotificationPage />}
          />

          <Route
            path="donors"
            element={
              <DemoPage roles={['admin']}>
                <Donors />
              </DemoPage>
            }
          />

          <Route
            path="requests"
            element={
              <DemoPage roles={['admin', 'hospital']}>
                <BloodRequests />
              </DemoPage>
            }
          />

          <Route
            path="matching"
            element={
              <DemoPage roles={['admin', 'hospital']}>
                <Matching />
              </DemoPage>
            }
          />

          <Route
            path="inventory"
            element={
              <DemoPage roles={['admin', 'hospital']}>
                <Inventory />
              </DemoPage>
            }
          />

          <Route
            path="geography"
            element={
              <DemoPage roles={['admin', 'hospital']}>
                <Geography />
              </DemoPage>
            }
          />

          <Route
            path="organs"
            element={
              <DemoPage
                roles={['admin', 'hospital', 'donor']}
              >
                <Organs />
              </DemoPage>
            }
          />

          <Route
            path="analytics"
            element={
              <DemoPage roles={['admin']}>
                <Analytics />
              </DemoPage>
            }
          />

        </Route>

        <Route
          path="/dashboard"
          element={<LegacyRedirect to="/portal/admin" />}
        />

        <Route
          path="/donors"
          element={<LegacyRedirect to="/portal/admin/donors" />}
        />

        <Route
          path="/requests"
          element={<LegacyRedirect to="/portal/admin/requests" />}
        />

        <Route
          path="/matching"
          element={<LegacyRedirect to="/portal/admin/matching" />}
        />

        <Route
          path="/inventory"
          element={<LegacyRedirect to="/portal/admin/inventory" />}
        />

        <Route
          path="/geography"
          element={<LegacyRedirect to="/portal/admin/geography" />}
        />

        <Route
          path="/organs"
          element={<LegacyRedirect to="/portal/admin/organs" />}
        />

        <Route
          path="/analytics"
          element={<LegacyRedirect to="/portal/admin/analytics" />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>

    </BrowserRouter>
  )
}