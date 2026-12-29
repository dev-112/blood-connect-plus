import { Link, useParams } from 'react-router-dom'

import {
  UserCircle,
  Hospital,
  Bell,
  ClipboardList,
  GitMerge,
  ShieldCheck,
  Package, MapPin, HeartPulse,
  ArrowRight
} from 'lucide-react'

import { Heading } from '../components/ui'

const portalContent = {
  donor: {
    title: 'Donor Overview',
    subtitle: 'Explore the donor experience in Blood Connect+.',
    icon: UserCircle,
    cards: [
      {
        title: 'Demo Profile',
        description: 'Explore a fictional donor profile and availability.',
        icon: UserCircle,
        path: 'profile'
      },
      {
        title: 'Notifications',
        description: 'View a demonstration of matching-based notifications.',
        icon: Bell,
        path: 'notifications'
      },
      {
        title: 'Organ Donation',
        description: 'Explore educational information about organ and tissue donation.',
        icon: HeartPulse,
        path: 'organs'
      }
    ]
  },

  hospital: {
    title: 'Hospital Overview',
    subtitle: 'Explore blood request management and compatibility matching.',
    icon: Hospital,
    cards: [
      {
        title: 'Blood Requests',
        description: 'View and manage synthetic blood requests.',
        icon: ClipboardList,
        path: 'requests'
      },
      {
        title: 'Compatibility Matching',
        description: 'Explore compatible fictional donor records.',
        icon: GitMerge,
        path: 'matching'
      },
      {
        title: 'Blood Bank Inventory',
        description: 'Inspect demonstration stock levels and stock alerts.',
        icon: Package,
        path: 'inventory'
      },
      {
        title: 'Geography',
        description: 'Explore the geographic distribution of synthetic requests and stock.',
        icon: MapPin,
        path: 'geography'
      },
      {
        title: 'Organ Referrals',
        description: 'Review the synthetic referral workflow and records.',
        icon: HeartPulse,
        path: 'organs'
      }
    ]
  }
}

export default function PortalOverview() {
  const { role } = useParams()
  const content = portalContent[role]

  if (!content) return null

  const Icon = content.icon

  return (
    <div className="page">

      <Heading
        title={content.title}
        subtitle={content.subtitle}
      />

      <div
        className="card"
        style={{
          padding: '32px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '24px'
        }}
      >
        <div className="stat-icon">
          <Icon size={32} />
        </div>

        <div>
          <h2>Welcome to Blood Connect+</h2>
          <p className="text-muted">
            You are exploring the {role} demonstration portal.
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px'
        }}
      >
        {content.cards.map(
          ({ title, description, icon: CardIcon, path }) => (
            <article
              className="card"
              key={path}
              style={{ padding: '28px' }}
            >
              <div className="stat-icon">
                <CardIcon size={24} />
              </div>

              <h2 style={{ margin: '20px 0 12px' }}>
                {title}
              </h2>

              <p className="text-muted">
                {description}
              </p>

              <Link
                to={`/portal/${role}/${path}`}
                className="button button-primary"
                style={{
                  marginTop: '24px',
                  textDecoration: 'none'
                }}
              >
                Explore
                <ArrowRight size={17} />
              </Link>
            </article>
          )
        )}
      </div>

      <div
        className="notice"
        style={{
          marginTop: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}
      >
        <ShieldCheck size={20} />
        Demonstration portal using synthetic data.
        Role selection is not account authentication.
      </div>

    </div>
  )
}