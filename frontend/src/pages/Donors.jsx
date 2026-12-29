import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'

import {
  Users,
  UserCheck,
  UserMinus,
  UserPlus,
  Search
} from 'lucide-react'

import { donorsApi } from '../services/api'
import { useRemote } from '../hooks/useRemote'
import { useDirectoryFilters } from '../hooks/useDirectoryFilters'
import { requestLocation } from '../services/drilldown'

import {
  BLOOD_GROUPS,
  Heading,
  StatCard,
  Feedback,
  Table,
  BloodGroup,
  Badge
} from '../components/ui'

import RecordModal from '../components/RecordModal'

export default function Donors() {
  const { readOnly } = useOutletContext()

  const { data, loading, error, refresh } =
    useRemote(donorsApi.getAll)

  const filters = useDirectoryFilters(
    'donor-directory',
    !!data && !loading && !error
  )

  const search = filters.value('search')
  const group = filters.value('group')
  const availability = filters.value('availability')
  const location = filters.value('location')

  const setSearch = v => filters.change('search', v)
  const setGroup = v => filters.change('group', v)
  const setAvailability = v => filters.change('availability', v)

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

  const donors = data || []

  const filtered = donors.filter(d =>
    [d.name, d.city, d.state, d.id]
      .join(' ')
      .toLowerCase()
      .includes(search.trim().toLowerCase()) &&
    (!location || requestLocation(d) === location) &&
    (!group || d.bloodGroup === group) &&
    (
      !availability ||
      (
        availability === 'unknown'
          ? d.available == null
          : d.available === (availability === 'available')
      )
    )
  )

  const status = d =>
    d.available === true
      ? 'Available'
      : d.available === false
        ? 'Unavailable'
        : 'Unknown'

  async function toggle(d) {
    setChanging(d.id)
    setActionError('')

    try {
      await donorsApi.setAvailability(
        d.id,
        d.available !== true
      )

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
        title="Donors"
        subtitle="Browse and manage synthetic donor records."
        refresh={refresh}
      >
        <button
          className="button button-primary"
          onClick={() => setShow(true)}
        >
          <UserPlus size={17} />

          {readOnly
            ? 'Simulate registration'
            : 'Add donor'}
        </button>
      </Heading>

      <div className="stats-grid three">

        <StatCard
          title="Registered donors"
          value={donors.length}
          icon={Users}
          description="Total donor records"
          onClick={() => filters.drill()}
          selected={!filters.params.size}
        />

        <StatCard
          title="Available donors"
          value={donors.filter(d => d.available === true).length}
          icon={UserCheck}
          description="Marked as available"
          variant="success"
          onClick={() => filters.drill({
            availability: 'available'
          })}
          selected={
            availability === 'available' &&
            filters.params.size === 1
          }
        />

        <StatCard
          title="Unavailable donors"
          value={donors.filter(d => d.available === false).length}
          icon={UserMinus}
          description="Marked as unavailable"
          onClick={() => filters.drill({
            availability: 'unavailable'
          })}
          selected={
            availability === 'unavailable' &&
            filters.params.size === 1
          }
        />
      </div>

      <section
        id="donor-directory"
        tabIndex={-1}
        className="card drill-target"
      >
        <div className="section-header">
          <h2>Donor directory</h2>

          <span aria-live="polite" className="text-muted">
            {filtered.length} of {donors.length} donors
          </span>
        </div>

        {actionError && (
          <p role="alert" className="form-error">
            {actionError}
          </p>
        )}

        <div className="directory-filters">

          <div className="search-field">
            <Search size={18} />

            <input
              className="input"
              type="search"
              aria-label="Search donors"
              placeholder="Search name, city, state or ID"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="input"
            aria-label="Blood group"
            value={group}
            onChange={e => setGroup(e.target.value)}
          >
            <option value="">All blood groups</option>

            {BLOOD_GROUPS.map(g => (
              <option key={g}>{g}</option>
            ))}
          </select>

          <select
            className="input"
            aria-label="Availability"
            value={availability}
            onChange={e => setAvailability(e.target.value)}
          >
            <option value="">All statuses</option>

            {['available', 'unavailable', 'unknown'].map(v => (
              <option key={v} value={v}>
                {v[0].toUpperCase() + v.slice(1)}
              </option>
            ))}
          </select>

          <button
            className="button button-secondary"
            onClick={filters.clear}
          >
            Clear filters
          </button>
        </div>

        {location && (
          <div className="drill-context">
            <button
              className="button button-secondary small"
              onClick={() => filters.change('location', '')}
            >
              Location: {location} ×
            </button>
          </div>
        )}

        <Table
          headers={[
            'ID',
            'Donor name',
            'Age',
            'Blood group',
            'City',
            'State',
            'Availability',
            ...(!readOnly ? ['Actions'] : [])
          ]}
          rows={filtered.map(d => ({
            id: d.id,
            cells: [
              '#' + d.id,
              d.name,
              d.age ?? '—',
              <BloodGroup value={d.bloodGroup} />,
              d.city || '—',
              d.state || '—',
              <Badge value={status(d)} />,

              ...(!readOnly ? [
                <button
                  className="button button-secondary small"
                  disabled={changing !== null}
                  onClick={() => toggle(d)}
                >
                  {changing === d.id
                    ? 'Saving...'
                    : d.available
                      ? 'Mark unavailable'
                      : 'Mark available'}
                </button>
              ] : [])
            ]
          }))}
        />
      </section>

      {show && (
        <RecordModal
          kind="donor"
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