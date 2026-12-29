import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Bell,
  AlertTriangle,
  Package,
  HeartPulse,
  CheckCheck,
  ArrowRight
} from 'lucide-react'

import {
  Heading,
  StatCard,
  Feedback,
  fmtDate
} from '../components/ui'

import { useRemote } from '../hooks/useRemote'
import { get } from '../services/api'

import './Notifications.css'

const loadNotifications = signal =>
  get('/notifications', signal)

export default function Notifications() {

  const { role } = useParams()

  const remote = useRemote(loadNotifications)

  const [filter, setFilter] = useState('All')
  const [read, setRead] = useState([])

  if (remote.loading || remote.error) {
    return (
      <Feedback
        loading={remote.loading}
        error={remote.error}
        retry={remote.refresh}
      />
    )
  }

  const records = remote.data?.records || []

  const unread = records.filter(
    item => !read.includes(item.id)
  )

  const critical = records.filter(
    item => item.category === 'Critical'
  )

  const filtered = records.filter(item => {

    if (filter === 'All') return true

    if (filter === 'Unread') {
      return !read.includes(item.id)
    }

    if (filter === 'Inventory') {
      return item.page === 'inventory'
    }

    return item.category === filter
  })

  function markRead(id) {
    setRead(previous =>
      previous.includes(id)
        ? previous
        : [...previous, id]
    )
  }

  function markAllRead() {
    setRead(records.map(item => item.id))
  }

  return (
    <div className="notifications-page">

      <Heading
        title="Alerts & Notifications"
        subtitle="Monitor simulated system alerts and activity."
        refresh={remote.refresh}
      >
        <button
          className="button button-secondary"
          onClick={markAllRead}
        >
          <CheckCheck size={18} />
          Mark all as read
        </button>
      </Heading>

      <div className="notification-stats">

        <StatCard
          title="Total Alerts"
          value={records.length}
          icon={Bell}
          description="Current system alerts"
          onClick={() => setFilter('All')}
        />

        <StatCard
          title="Unread"
          value={unread.length}
          icon={Bell}
          description="Pending review"
          onClick={() => setFilter('Unread')}
        />

        <StatCard
          title="Critical Alerts"
          value={critical.length}
          icon={AlertTriangle}
          description="Simulated priority alerts"
          variant="danger"
          onClick={() => setFilter('Critical')}
        />

      </div>

      <section className="card notification-panel">

        <div className="notification-filters">

          {[
            'All',
            'Unread',
            'Critical',
            'Inventory',
            'Referral'
          ].map(item => (

            <button
              key={item}
              className={
                filter === item
                  ? 'notification-filter active'
                  : 'notification-filter'
              }
              onClick={() => setFilter(item)}
            >
              {item}
            </button>

          ))}

        </div>

        <div className="notification-list">

          {filtered.length === 0 && (
            <p className="text-muted">
              No notifications in this category.
            </p>
          )}

          {filtered.map(item => {

            const isRead = read.includes(item.id)

            const Icon =
              item.category === 'Critical'
                ? AlertTriangle
                : item.page === 'inventory'
                  ? Package
                  : HeartPulse

            return (

              <article
                key={item.id}
                className={
                  `notification-item ${
                    isRead ? 'read' : 'unread'
                  }`
                }
              >

                <div className={
                  `notification-icon ${
                    item.category.toLowerCase()
                  }`
                }>
                  <Icon size={22} />
                </div>

                <div className="notification-content">

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                  <small>
                    {fmtDate(item.createdAt)}
                    {' · '}
                    {item.category}
                  </small>

                </div>

                <div className="notification-actions">

                  {!isRead && (
                    <button
                      className="button button-secondary"
                      onClick={() => markRead(item.id)}
                    >
                      Mark read
                    </button>
                  )}

                  <Link
                    className="button button-secondary"
                    to={`/portal/${role}/${item.page}`}
                    onClick={() => markRead(item.id)}
                  >
                    View
                    <ArrowRight size={16} />
                  </Link>

                </div>

              </article>
            )
          })}

        </div>

      </section>

      <p className="text-muted">
        Academic simulation only. Alerts are generated
        from synthetic database records and are not
        real emergency notifications.
      </p>

    </div>
  )
}