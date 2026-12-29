import { useState } from 'react'

import {
  NavLink,
  Outlet,
  useLocation,
  useParams,
  Navigate
} from 'react-router-dom'

import {
  Droplets,
  LayoutDashboard,
  Users,
  ClipboardList,
  GitMerge,
  ChartNoAxesCombined,
  X,
  Menu,
  Sun,
  Moon,
  Monitor,
  ShieldCheck,
  Home,
  ArrowLeftRight,
  Bell,
  UserCircle,
  Package,
  MapPin,
  HeartPulse
} from 'lucide-react'

import { useTheme } from '../hooks/useTheme'
import { useRemote } from '../hooks/useRemote'
import { get } from '../services/api'

const roleNames = {
  donor: 'Donor Portal',
  hospital: 'Hospital Portal',
  admin: 'Administrator Portal'
}

const navigation = {

  donor: [
    ['Overview', '', LayoutDashboard],
    ['Profile & Registration', 'profile', UserCircle],
    ['Notifications', 'notifications', Bell],
    ['Organ Donation', 'organs', HeartPulse]
  ],

  hospital: [
    ['Overview', '', LayoutDashboard],
    ['Blood Requests', 'requests', ClipboardList],
    ['Matching', 'matching', GitMerge],
    ['Inventory', 'inventory', Package],
    ['Geography', 'geography', MapPin],
    ['Organ Referrals', 'organs', HeartPulse],
    ['Notifications', 'notifications', Bell]
  ],

  admin: [
    ['Dashboard', '', LayoutDashboard],
    ['Donors', 'donors', Users],
    ['Blood Requests', 'requests', ClipboardList],
    ['Matching', 'matching', GitMerge],
    ['Inventory', 'inventory', Package],
    ['Geography', 'geography', MapPin],
    ['Organ Referrals', 'organs', HeartPulse],
    ['Analytics', 'analytics', ChartNoAxesCombined],
    ['Notifications', 'notifications', Bell]
  ]
}

const loadHealth = signal => get('/health', signal)

export default function AppLayout() {
  const [open, setOpen] = useState(false)

  const { theme, setTheme } = useTheme()
  const health = useRemote(loadHealth)

  const { pathname } = useLocation()
  const { role = 'admin' } = useParams()

  const readOnly = health.data?.readOnly ?? true

  if (!navigation[role]) {
    return <Navigate to="/" replace />
  }

  const base = `/portal/${role}`

  const nav = navigation[role].map(
    ([name, path, Icon]) => [
      name,
      path ? `${base}/${path}` : base,
      Icon
    ]
  )

  const currentPage =
    nav.find(item => item[1] === pathname)?.[0]
    || roleNames[role]

  return (
    <div className="app-layout">

      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={
          'sidebar ' + (open ? 'sidebar-open' : '')
        }
      >
        <div className="sidebar-brand">

          <span className="brand-mark">
            <Droplets size={25} />
          </span>

          <div>
            <strong>Blood Connect+</strong>
            <small>{roleNames[role]}</small>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>

        </div>

        <nav
          className="sidebar-nav"
          aria-label="Main navigation"
        >
          {nav.map(([name, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              end={path === base}
              onClick={() => setOpen(false)}
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}

          <div
            style={{
              borderTop: '1px solid var(--border)',
              margin: '16px 0 8px'
            }}
          />

          <NavLink to="/" end>
            <Home size={19} />
            Home
          </NavLink>

          <NavLink to="/#portals">
            <ArrowLeftRight size={19} />
            Switch Portal
          </NavLink>

        </nav>

        <div className="sidebar-footer">
          <ShieldCheck size={18} />

          <div>
            <strong>Academic prototype</strong>
            <small>Synthetic data only</small>
          </div>
        </div>

      </aside>

      <div className="main-layout">

        <header className="topbar">

          <div className="topbar-left">

            <button
              className="icon-button mobile-menu"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <h2>{currentPage}</h2>

          </div>

          <div className="topbar-right">

            <span className="connection">
              <i className={health.data ? 'online' : ''} />

              {health.data
                ? 'API connected'
                : 'API unavailable'}
            </span>

            <NavLink
              to={`${base}/notifications`}
              className="button button-secondary"
              title="Alerts & Notifications"
              aria-label="Alerts and notifications"
            >
              <Bell size={20} />
            </NavLink>

            <div
              className="theme-switcher"
              role="group"
              aria-label="Appearance"
            >
              {[
                ['light', Sun],
                ['dark', Moon],
                ['system', Monitor]
              ].map(([t, Icon]) => (
                <button
                  key={t}
                  className={theme === t ? 'active' : ''}
                  aria-pressed={theme === t}
                  aria-label={t + ' theme'}
                  title={t + ' theme'}
                  onClick={() => setTheme(t)}
                >
                  <Icon size={17} />
                </button>
              ))}
            </div>

          </div>

        </header>

        <main className="page-content">

          {readOnly && health.data && (
            <div className="notice">
              Hosted academic demo. Interactive registration
              simulations are available, but database
              modifications are disabled.
            </div>
          )}

          <Outlet context={{ readOnly, role }} />

        </main>

      </div>

    </div>
  )
}