import { useDirectoryFilters } from '../hooks/useDirectoryFilters'
import { scrollToSection,requestLocation } from '../services/drilldown'

import {
  Droplets,
  Hospital,
  AlertTriangle,
  PackageX
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'

import {
  Heading,
  StatCard,
  Feedback,
  Table,
  BloodGroup,
  Badge,
  ChartChoices
} from '../components/ui'

import { useRemote } from '../hooks/useRemote'
import { get } from '../services/api'

const loadInventory = signal => get('/inventory', signal)

export default function Inventory() {

  const remote = useRemote(loadInventory)

  const filters=useDirectoryFilters('inventory-records',!!remote.data&&!remote.loading&&!remote.error)
  const hospital=filters.value('hospital'), group=filters.value('group'),status=filters.value('status'),location=filters.value('location')
  const setHospital=v=>filters.change('hospital',v),setGroup=v=>filters.change('group',v),setStatus=v=>filters.change('status',v)
  const facilityKey=r=>JSON.stringify([r.hospital,r.city,r.state])

  const data = remote.data

  if (!data || remote.error) {
    return (
      <Feedback
        loading={remote.loading}
        error={remote.error}
        retry={remote.refresh}
      />
    )
  }

  const { summary, records, byBloodGroup, byHospital } = data

  const outOfStock = records.filter(
  record => record.units === 0
)

const lowStock = records.filter(
  record =>
    record.units > 0 &&
    record.units < record.minimumStock
)

  const hospitals = Array.from(new Map(records.map(record=>[facilityKey(record),record])).values())

  const groups = [
    'A+', 'A-', 'B+', 'B-',
    'AB+', 'AB-', 'O+', 'O-'
  ]

  const filtered = records.filter(record => (
    (!hospital || facilityKey(record) === hospital) &&
    (!location || requestLocation(record) === location) &&
    (!group || record.bloodGroup === group) &&
    (!status || record.status === status)
  ))

  return (
    <div className="page">

      <Heading
        title="Blood Bank Inventory"
        subtitle="Monitor synthetic blood stock across demonstration hospitals."
        refresh={remote.refresh}
      />

      <div className="notice">
        Synthetic inventory only. Stock levels and thresholds
        are illustrative and are not clinical recommendations.
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        margin: '24px 0'
      }}>

        <StatCard
          title="Total Stock"
          value={summary.totalUnits}
          icon={Droplets}
          description="Synthetic blood units"
          onClick={()=>filters.drill()}
          action="View stock records"
        />

        <StatCard
          title="Hospitals"
          value={summary.totalHospitals}
          icon={Hospital}
          description="Demonstration facilities"
          onClick={()=>scrollToSection('inventory-hospitals')}
          action="View facilities"
        />

        <StatCard
          title="Low Stock"
          value={summary.lowStock}
          icon={AlertTriangle}
          description="Records below demo threshold"
          onClick={()=>filters.drill({status:'Low Stock'})}
          selected={status==='Low Stock'&&filters.params.size===1}
          variant="warning"
        />

        <StatCard
          title="Out of Stock"
          value={summary.outOfStock}
          icon={PackageX}
          description="Records with zero units"
          onClick={()=>filters.drill({status:'Out of Stock'})}
          selected={status==='Out of Stock'&&filters.params.size===1}
          variant="danger"
        />

      </div>

      <section
        className="card"
        style={{
          padding: '24px',
          marginBottom: '24px'
        }}
      >
        <section style={{ marginBottom: '24px' }}>

  <h2 style={{ marginBottom: '8px' }}>
    Stock Alerts
  </h2>

  <p className="text-muted">
    Inventory records requiring attention in the simulation.
  </p>

  <div style={{
    display: 'grid',
    gridTemplateColumns:
      'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
    marginTop: '20px'
  }}>

    {[
      {
        title: 'Out of Stock',
        items: outOfStock,
        color: 'var(--danger)',
        Icon: PackageX
      },
      {
        title: 'Low Stock',
        items: lowStock,
        color: 'var(--warning)',
        Icon: AlertTriangle
      }
    ].map(({ title, items, color, Icon }) => (

      <article
        key={title}
        className="card"
        style={{
          padding: '24px',
          borderTop: `3px solid ${color}`
        }}
      >

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color
        }}>
          <Icon size={22} />
          <h3>{title} ({items.length})</h3>
        </div>

        <div style={{
          maxHeight: '320px',
          overflowY: 'auto',
          marginTop: '16px'
        }}>

          {items.length === 0 && (
            <p className="text-muted">
              No stock alerts in this category.
            </p>
          )}

          {items.map(record => (

            <button type="button"
              key={record.id}
              className="stock-alert-item"
              onClick={()=>filters.drill({hospital:facilityKey(record),group:record.bloodGroup,status:record.status})}
              title="View this stock record"
            >

              <BloodGroup value={record.bloodGroup} />

              <span style={{ flex: 1 }}>
                <strong>{record.hospital}</strong>

                <span className="text-muted" style={{ display: 'block' }}>
                  {record.city}, {record.state}
                </span>
              </span>

              <span style={{ textAlign: 'right' }}>
                <strong style={{ color }}>
                  {record.units} units
                </strong>

                <span className="text-muted" style={{ display: 'block' }}>
                  Threshold: {record.minimumStock}
                </span>
              </span>

            </button>

          ))}

        </div>

      </article>

    ))}

  </div>

</section>
        <h2>Inventory by Blood Group</h2>

        <p className="text-muted">
          Total synthetic stock across all facilities.
        </p>

        <div style={{
          height: '300px',
          marginTop: '24px'
        }}>

          <ResponsiveContainer width="100%" height="100%">

            <BarChart data={byBloodGroup}>

              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="bloodGroup"
                stroke="var(--text-muted)"
              />

              <YAxis
                stroke="var(--text-muted)"
                allowDecimals={false}
              />

              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px'
                }}
              />

              <Bar
                onClick={(_,index)=>filters.drill({group:byBloodGroup[index].bloodGroup})}
                cursor="pointer"
                dataKey="units"
                name="Available units"
                fill="#be123c"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        <ChartChoices label="View stock records by blood group" items={byBloodGroup.map(r=>({key:r.bloodGroup,label:r.bloodGroup}))} onSelect={group=>filters.drill({group})}/>
      </section>

      <section id="inventory-hospitals" tabIndex={-1} className="card drill-target">
        <div className="section-header"><h2>Hospital stock totals</h2><span className="text-muted">{byHospital.length} facilities</span></div>
        <Table headers={['Hospital','Location','Total stock','Records']} rows={byHospital.map(r=>({id:facilityKey(r),cells:[r.hospital,requestLocation(r),r.units,<button className="button button-secondary small" onClick={()=>filters.drill({hospital:facilityKey(r)})}>View stock</button>]}))}/>
      </section>

      <section id="inventory-records" tabIndex={-1}
        className="card drill-target"
        style={{ padding: '24px' }}
      >

        <h2>Hospital Inventory</h2>

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          margin: '24px 0'
        }}>

          <select
            className="input"
            aria-label="Filter hospital"
            value={hospital}
            onChange={e => setHospital(e.target.value)}
          >
            <option value="">All Hospitals</option>

            {hospitals.map(r => (
              <option key={facilityKey(r)} value={facilityKey(r)}>
                {r.hospital} · {r.city}, {r.state}
              </option>
            ))}
          </select>

          <select
            className="input"
            aria-label="Filter blood group"
            value={group}
            onChange={e => setGroup(e.target.value)}
          >
            <option value="">All Blood Groups</option>

            {groups.map(name => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            className="input"
            aria-label="Filter stock status"
            value={status}
            onChange={e => setStatus(e.target.value)}
          >
            <option value="">All Stock Statuses</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          <button
            className="button button-secondary"
            onClick={filters.clear}
          >
            Reset Filters
          </button>

        </div>

        {location&&<div className="drill-context"><button className="button button-secondary small" onClick={()=>filters.change('location','')}>Location: {location} ×</button></div>}
        <p className="text-muted" aria-live="polite">
          Showing {filtered.length} of {records.length} records · {filtered.reduce((n,r)=>n+r.units,0)} units
        </p>

        <Table
          headers={[
            'Hospital',
            'Location',
            'Blood Group',
            'Available Units',
            'Demo Threshold',
            'Status'
          ]}
          rows={filtered.map(record => ({
            id: record.id,
            cells: [
              record.hospital,
              `${record.city}, ${record.state}`,
              <BloodGroup value={record.bloodGroup} />,
              record.units,
              record.minimumStock,
              <Badge value={record.status} />
            ]
          }))}
        />

      </section>

    </div>
  )
}