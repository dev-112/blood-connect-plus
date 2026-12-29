import { useState } from 'react'

import {
  UserCircle,
  UserPlus,
  Bell,
  MapPin
} from 'lucide-react'

import { Heading, BloodGroup } from '../components/ui'
import RecordModal from '../components/RecordModal'

export function DonorProfile() {
  const [available, setAvailable] = useState(true)
  const [showRegistration, setShowRegistration] = useState(false)

  return (
    <div className="page">

      <Heading
        title="Demo Donor Profile"
        subtitle="Illustrative profile using fictional information."
      >
        <button
          className="button button-primary"
          onClick={() => setShowRegistration(true)}
        >
          <UserPlus size={18} />
          Simulate registration
        </button>
      </Heading>

      <div className="card" style={{ padding: '28px' }}>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '20px',
            marginBottom: '28px'
          }}
        >
          <div className="stat-icon">
            <UserCircle size={32} />
          </div>

          <div>
            <h2>Demo Donor</h2>

            <p className="text-muted">
              Synthetic profile
            </p>
          </div>

          <BloodGroup value="O+" />
        </div>

        <p>
          <MapPin size={16} />
          {' '}Pune, Maharashtra
        </p>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            marginTop: '24px',
            paddingTop: '24px'
          }}
        >
          <h3>Availability</h3>

          <p className="text-muted">
            Current demo status:
            {' '}{available ? 'Available' : 'Unavailable'}
          </p>

          <button
            className="button button-primary"
            style={{ marginTop: '16px' }}
            onClick={() => setAvailable(!available)}
          >
            {available
              ? 'Set Unavailable'
              : 'Set Available'}
          </button>
        </div>

      </div>

      <div
        className="card"
        style={{
          marginTop: '20px',
          padding: '28px'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}
        >
          <div className="stat-icon">
            <UserPlus size={26} />
          </div>

          <div>
            <h2>Donor registration demonstration</h2>

            <p className="text-muted">
              Explore the registration workflow using
              a fictional donor identity.
            </p>
          </div>
        </div>

        <p style={{ margin: '20px 0' }}>
          This demonstration illustrates how donor
          information, blood group, location and
          availability could be recorded by the platform.
        </p>

        <button
          className="button button-primary"
          onClick={() => setShowRegistration(true)}
        >
          <UserPlus size={17} />
          Open registration demo
        </button>
      </div>

      <div className="notice" style={{ marginTop: '20px' }}>
        This profile is illustrative. Availability changes
        and registration simulations are temporary and do
        not affect database records.
      </div>

      {showRegistration && (
        <RecordModal
          kind="donor"
          simulation={true}
          onClose={() => setShowRegistration(false)}
          onSuccess={() => setShowRegistration(false)}
        />
      )}

    </div>
  )
}

export function DonorNotifications() {
  const [read, setRead] = useState(false)

  return (
    <div className="page">

      <Heading
        title="Notifications"
        subtitle="Simulated donor notification experience."
      />

      <article className="card" style={{ padding: '28px' }}>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}
        >
          <div className="stat-icon">
            <Bell size={24} />
          </div>

          <div>
            <h3>Example matching notification</h3>

            <p className="text-muted">
              {read ? 'Read' : 'Unread'} · Simulation
            </p>
          </div>
        </div>

        <p style={{ margin: '24px 0' }}>
          A fictional blood request has matched the
          example donor's blood group and location.
          This illustrates how the notification system
          would communicate a potential match.
        </p>

        <button
          className="button button-secondary"
          disabled={read}
          onClick={() => setRead(true)}
        >
          {read
            ? 'Marked as Read'
            : 'Mark as Read'}
        </button>

      </article>

      <div className="notice" style={{ marginTop: '20px' }}>
        Example notification only. No real messages
        are sent and no donation is being requested.
      </div>

    </div>
  )
}