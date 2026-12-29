import { useState } from 'react'
import { useOutletContext, Link } from 'react-router-dom'

import {
  ClipboardList,
  AlertCircle,
  Droplets,
  Plus,
  Search
} from 'lucide-react'

import { requestsApi } from '../services/api'
import { useRemote } from '../hooks/useRemote'
import { useDirectoryFilters } from '../hooks/useDirectoryFilters'
import { directoryUrl, filterRequests } from '../services/drilldown'

import {
  Heading,
  StatCard,
  Feedback,
  Table,
  BloodGroup,
  Badge,
  fmtDate,
  BLOOD_GROUPS
} from '../components/ui'

import RecordModal from '../components/RecordModal'

export default function BloodRequests() {
  const { readOnly, role } = useOutletContext()

  const { data, loading, error, refresh } =
    useRemote(requestsApi.getAll)

  const filters = useDirectoryFilters(
    'request-history',
    !!data && !loading && !error
  )

  const search = filters.value('search')
  const group = filters.value('group')
  const urgency = filters.value('urgency')
  const status = filters.value('status')

  const setSearch = v => filters.change('search', v)
  const setGroup = v => filters.change('group', v)
  const setUrgency = v => filters.change('urgency', v)
  const setStatus = v => filters.change('status', v)

  const [show, setShow] = useState(false)
  const [changing, setChanging] = useState(null)
  const [actionError, setActionError] = useState('')

  if (loading || error) {
    return (
      <Feedback
        loading={loading}
        error={error}
        retry={refresh}
      />
    )
  }

  const rows = data || []
  const pending = rows.filter(r => r.status === 'Pending')

  const filtered = filterRequests(rows, filters.params)

  const pendingOnly =
    status === 'Pending' &&
    filters.params.size === 1

  const criticalOnly =
    status === 'Pending' &&
    urgency === 'Critical' &&
    filters.params.size === 2

  const drillContext = [
    ['month', 'Month'],
    ['location', 'Location'],
    ['id', 'Request']
  ].filter(([key]) => filters.value(key))

  async function change(id, value) {
    setChanging(id)
    setActionError('')

    try {
      await requestsApi.setStatus(id, value)
      refresh()

    } catch (e) {
      setActionError(e.message)
    } finally {
      setChanging(null)
    }
  }

  return (
    <div className="page">

      <Heading
        title="Blood requests"
        subtitle="Manage synthetic requests and track their status."
        refresh={refresh}
      >
        <button
          className="button button-primary"
          onClick={() => setShow(true)}
        >
          <Plus size={17} />

          {readOnly
            ? 'Simulate blood request'
            : 'New request'}
        </button>
      </Heading>

      <div className="stats-grid three">

        <StatCard
          title="Pending requests"
          value={pending.length}
          icon={ClipboardList}
          description="Awaiting matching or closure"
          onClick={() => filters.drill({
            status: 'Pending'
          })}
          selected={pendingOnly}
        />

        <StatCard
          title="Critical pending"
          value={
            pending.filter(r => r.urgency === 'Critical').length
          }
          icon={AlertCircle}
          description="Marked critical"
          variant="danger"
          onClick={() => filters.drill({
            status: 'Pending',
            urgency: 'Critical'
          })}
          selected={criticalOnly}
        />

        <StatCard
          title="Pending units"
          value={pending.reduce((n, r) => n + r.units, 0)}
          icon={Droplets}
          description="Units requested"
          onClick={() => filters.drill({
            status: 'Pending'
          })}
          action="View contributing requests"
        />

      </div>

      <section
        id="request-history"
        tabIndex={-1}
        className="card drill-target"
      >
        <div className="section-header">
          <h2>Request history</h2>

          <span className="text-muted" aria-live="polite">
            {filtered.length} of {rows.length} requests
            {' · '}
            {filtered.reduce(
              (sum, r) => sum + (r.units || 0), 0
            )} units
          </span>
        </div>

        {actionError && (
          <p className="form-error" role="alert">
            {actionError}
          </p>
        )}

        <div className="directory-filters">

          <div className="search-field">
            <Search size={18} />

            <input
              className="input"
              type="search"
              placeholder="Search ID, requester, hospital or location"
              aria-label="Search requests"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {[
            [
              group,
              setGroup,
              'Blood group',
              BLOOD_GROUPS
            ],
            [
              urgency,
              setUrgency,
              'Urgency',
              ['Normal', 'Urgent', 'Critical', 'Unknown']
            ],
            [
              status,
              setStatus,
              'Status',
              ['Pending', 'Fulfilled', 'Cancelled', 'Unknown']
            ]
          ].map(([v, set, label, options]) => (
            <select
              key={label}
              className="input"
              aria-label={label}
              value={v}
              onChange={e => set(e.target.value)}
            >
              <option value="">
                {label === 'Urgency'
                  ? 'All urgencies'
                  : label === 'Status'
                    ? 'All statuses'
                    : 'All blood groups'}
              </option>

              {options.map(o => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ))}

          <button
            className="button button-secondary"
            onClick={filters.clear}
          >
            Clear filters
          </button>

        </div>

        {drillContext.length > 0 && (
          <div className="drill-context">

            {drillContext.map(([key, label]) => (
              <button
                key={key}
                className="button button-secondary small"
                onClick={() => filters.change(key, '')}
                title={'Remove ' + label + ' filter'}
              >
                {label}: {filters.value(key)} ×
              </button>
            ))}

          </div>
        )}

        <Table
          headers={[
            'ID',
            'Requester',
            'Group',
            'Units',
            'Hospital',
            'Location',
            'Urgency',
            'Status',
            'Date',
            'Actions'
          ]}
          rows={filtered.map(r => ({
            id: r.id,

            cells: [
              '#' + r.id,
              r.requesterName,
              <BloodGroup value={r.bloodGroup} />,
              r.units,
              r.hospital || '—',
              [r.city, r.state].filter(Boolean).join(', ') || '—',
              <Badge value={r.urgency} />,
              <Badge value={r.status} />,
              fmtDate(r.createdAt),

              <div className="row-actions">

                {r.status === 'Pending' && (
                  <Link
                    className="button button-secondary small"
                    to={directoryUrl(
                      role || 'admin',
                      'matching',
                      { request: r.id }
                    )}
                  >
                    Find matches
                  </Link>
                )}

                {!readOnly && (
                  <select
                    className="input compact-input"
                    value={r.status || ''}
                    disabled={changing !== null}
                    aria-label={'Status for request ' + r.id}
                    onChange={e => change(
                      r.id,
                      e.target.value
                    )}
                  >
                    <option value="" disabled>
                      Set status
                    </option>

                    {[
                      'Pending',
                      'Fulfilled',
                      'Cancelled'
                    ].map(s => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                )}

              </div>
            ]
          }))}
        />
      </section>

      {show && (
        <RecordModal
          kind="request"
          simulation={readOnly}
          onClose={() => setShow(false)}
          onSuccess={() => {
            setShow(false)
            filters.clear()
            refresh()
          }}
        />
      )}

    </div>
  )
}