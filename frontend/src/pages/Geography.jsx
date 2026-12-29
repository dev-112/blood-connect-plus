import { useState, useCallback, useEffect, useMemo } from 'react'

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet'

import {
  Users,
  Droplets,
  MapPin,
  ClipboardList
} from 'lucide-react'

import {
  Heading,
  StatCard,
  Feedback,
  Table,
  BLOOD_GROUPS
} from '../components/ui'

import { useRemote } from '../hooks/useRemote'
import { get } from '../services/api'
import { Link, useParams } from 'react-router-dom'
import { scrollToSection, directoryUrl, requestLocation } from '../services/drilldown'
import { cityCoordinates } from '../data/cityCoordinates'

import 'leaflet/dist/leaflet.css'
import './Geography.css'


function FitMap({ records }) {
  const map = useMap()

  useEffect(() => {
    if (records.length === 1) {
      map.setView(records[0].coordinates, 9)
    } else if (records.length > 1) {
      map.fitBounds(
        records.map(record => record.coordinates),
        {
          padding: [50, 50],
          maxZoom: 8
        }
      )
    } else {
      map.setView([20.5937,78.9629],5)
    }
  }, [map, records])

  return null
}


function markerColor(record, mode) {

  if (mode === 'inventory') {
    if (!record.hasInventory) return '#94a3b8'
    if (record.shortages > 0) return '#ef4444'
    if (record.lowStock > 0) return '#f59e0b'
    return '#14b8a6'
  }

  if (mode === 'demand') return '#e11d48'

  return '#3b82f6'
}


function markerRadius(record, mode) {

  const value =
    mode === 'donors'
      ? record.donors
      : mode === 'demand'
        ? record.demand
        : record.stock

  return Math.max(
    7,
    Math.min(32, Math.sqrt(value) * 2.5)
  )
}


export default function Geography() {

  const {role}=useParams()
  const [group, setGroup] = useState('All')
  const [state, setState] = useState('All')
  const [mode, setMode] = useState('inventory')

  const loadGeography = useCallback(
    signal => get(
      `/geography?blood_group=${encodeURIComponent(group)}`,
      signal
    ),
    [group]
  )

  const remote = useRemote(loadGeography)

  const mapped=useMemo(()=>(remote.data||[])
    .filter(record=>state==='All'||record.state===state)
    .map(record=>({...record,coordinates:cityCoordinates[`${record.city}, ${record.state}`]}))
    .filter(record=>record.coordinates),[remote.data,state])

  if (!remote.data || remote.loading || remote.error) {
    return (
      <Feedback
        loading={remote.loading}
        error={remote.error}
        retry={remote.refresh}
      />
    )
  }

  const records = remote.data

  const states = [
    ...new Set(records.map(record => record.state))
  ].sort()

  const filtered = records.filter(
    record => state === 'All' || record.state === state
  )

  const totals = filtered.reduce(
    (result, record) => ({
      donors: result.donors + record.donors,
      demand: result.demand + record.demand,
      stock: result.stock + record.stock
    }),
    { donors: 0, demand: 0, stock: 0 }
  )

  return (
    <div className="page">

      <Heading
        title="Geographical Dashboard"
        subtitle="Explore the geographical distribution of synthetic blood supply and demand."
        refresh={remote.refresh}
      />

      <div className="notice">
        Academic simulation. Markers represent approximate
        city centres, not real donor or hospital locations.
      </div>

      <div className="geo-stats">

        <StatCard
          title="Locations"
          value={filtered.length}
          icon={MapPin}
          description="Cities in selected data"
          onClick={()=>scrollToSection('regional-statistics')}
          action="View regional table"
        />

        <StatCard
          title="Registered Donors"
          value={totals.donors}
          icon={Users}
          description="Synthetic donor records"
          onClick={()=>{setMode('donors');scrollToSection('geography-map')}}
          selected={mode==='donors'}
          action="View map layer"
        />

        <StatCard
          title="Pending Demand"
          value={totals.demand}
          icon={ClipboardList}
          description="Requested units"
          onClick={()=>{setMode('demand');scrollToSection('geography-map')}}
          selected={mode==='demand'}
          action="View map layer"
        />

        <StatCard
          title="Inventory"
          value={totals.stock}
          icon={Droplets}
          description="Recorded synthetic stock"
          onClick={()=>{setMode('inventory');scrollToSection('geography-map')}}
          selected={mode==='inventory'}
          action="View map layer"
        />

      </div>

      <section id="geography-map" tabIndex={-1} className="card geo-map-card drill-target">

        <div className="geo-controls">

          <div>
            <h2>Geographical Distribution</h2>
            <p className="text-muted">
              Select a marker to explore city statistics.
            </p>
          </div>

          <div className="geo-filters">

            <select
              className="input"
              aria-label="Map layer"
              value={mode}
              onChange={e => setMode(e.target.value)}
            >
              <option value="inventory">
                Inventory Status
              </option>
              <option value="donors">
                Donor Distribution
              </option>
              <option value="demand">
                Pending Demand
              </option>
            </select>

            <select
              className="input"
              aria-label="Filter blood group"
              value={group}
              onChange={e => {setGroup(e.target.value);setState('All')}}
            >
              <option value="All">All Blood Groups</option>

              {BLOOD_GROUPS.map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            <select
              className="input"
              aria-label="Filter state"
              value={state}
              onChange={e => setState(e.target.value)}
            >
              <option value="All">All States</option>

              {states.map(value => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

          </div>

        </div>

        <div className="geo-map">

          <MapContainer
            center={[20.5937, 78.9629]}
            zoom={5}
            scrollWheelZoom={false}
            style={{
              width: '100%',
              height: '100%'
            }}
          >

            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />

            <FitMap records={mapped} />

            {mapped.map(record => (

              <CircleMarker
                key={`${record.city}-${record.state}`}
                center={record.coordinates}
                radius={markerRadius(record, mode)}
                pathOptions={{
                  color: markerColor(record, mode),
                  fillColor: markerColor(record, mode),
                  fillOpacity: 0.65,
                  weight: 2
                }}
              >

                <Popup>

                  <div className="geo-popup">

                    <h3>{record.city}</h3>
                    <small>{record.state}</small>

                    <hr />

                    <p>Donors: <b>{record.donors}</b></p>
                    <p>Available: <b>{record.available}</b></p>
                    <p>Pending requests: <b>{record.pending}</b></p>
                    <p>Requested units: <b>{record.demand}</b></p>

                    {record.hasInventory ? (
                      <>
                        <p>Inventory: <b>{record.stock}</b></p>
                        <p>Out of stock: <b>{record.shortages}</b></p>
                        <p>Low stock: <b>{record.lowStock}</b></p>
                      </>
                    ) : (
                      <p>No inventory records</p>
                    )}

                    <div className="geo-popup-links">
                      {role==='admin'&&<Link to={directoryUrl(role,'donors',{location:requestLocation(record),group:group==='All'?'':group},'donor-directory')}>View donors</Link>}
                      <Link to={directoryUrl(role,'requests',{location:requestLocation(record),group:group==='All'?'':group,status:'Pending'},'request-history')}>View pending requests</Link>
                      {record.hasInventory&&<Link to={directoryUrl(role,'inventory',{location:requestLocation(record),group:group==='All'?'':group},'inventory-records')}>View inventory</Link>}
                    </div>
                    <small>Synthetic data only</small>

                  </div>

                </Popup>

              </CircleMarker>

            ))}

          </MapContainer>

        </div>

        <div className="geo-legend">

          {mode === 'inventory' ? (
            <>
              <span>
                <i style={{ background: '#ef4444' }} />
                Out-of-stock records
              </span>

              <span>
                <i style={{ background: '#f59e0b' }} />
                Low-stock records
              </span>

              <span>
                <i style={{ background: '#14b8a6' }} />
                No recorded stock alerts
              </span>

              <span>
                <i style={{ background: '#94a3b8' }} />
                No inventory data
              </span>
            </>
          ) : (
            <span>
              <i style={{
                background:
                  mode === 'donors' ? '#3b82f6' : '#e11d48'
              }} />

              {mode === 'donors'
                ? 'Donor distribution'
                : 'Pending requested units'}

              {' — larger circles indicate higher values'}
            </span>
          )}

        </div>

        <p className="text-muted">
          Showing {mapped.length} of {filtered.length} locations
          on the map. Locations without coordinates remain
          visible in the table below.
        </p>

      </section>

      <section
        id="regional-statistics"
        tabIndex={-1}
        className="card drill-target"
        style={{ padding: '24px', marginTop: '24px' }}
      >

        <h2 style={{ marginBottom: '20px' }}>
          Regional Statistics
        </h2>

        <Table
          headers={[
            'City',
            'State',
            'Donors',
            'Available',
            'Pending Requests',
            'Demand',
            'Stock',
            'Out of Stock',
            'Low Stock'
          ]}
          rows={filtered.map(record => ({
            id: `${record.city}-${record.state}`,
            cells: [
              record.city,
              record.state,
              record.donors,
              record.available,
              record.pending,
              record.demand,
              record.hasInventory ? record.stock : 'N/A',
              record.hasInventory ? record.shortages : 'N/A',
              record.hasInventory ? record.lowStock : 'N/A'
            ]
          }))}
        />

      </section>

    </div>
  )
}