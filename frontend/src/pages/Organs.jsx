import TransplantFinder from '../components/TransplantFinder'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { scrollToSection } from '../services/drilldown'

import {
  HeartPulse,
  ClipboardList,
  Clock,
  Activity,
  Hospital,
  ShieldCheck,
  ArrowDown,
  ExternalLink,
  Info
} from 'lucide-react'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts'

import {
  Heading,
  StatCard,
  Feedback,
  Table,
  fmtDate,
  ChartChoices
} from '../components/ui'

import { useRemote } from '../hooks/useRemote'
import { get } from '../services/api'

import './Organs.css'


const organInformation = [
  {
    name: 'Kidney',
    type: 'Organ',
    description:
      'Kidneys filter waste and regulate fluid balance. Donation may occur through medically assessed living or deceased donation pathways.'
  },
  {
    name: 'Liver',
    type: 'Organ',
    description:
      'The liver performs essential metabolic functions. Transplantation may involve living or deceased donation pathways.'
  },
  {
    name: 'Heart',
    type: 'Organ',
    description:
      'The heart circulates blood throughout the body. Heart transplantation requires specialized deceased donation coordination.'
  },
  {
    name: 'Lungs',
    type: 'Organ',
    description:
      'Lungs support oxygen exchange. Lung transplantation requires specialized clinical assessment and coordination.'
  },
  {
    name: 'Pancreas',
    type: 'Organ',
    description:
      'The pancreas regulates blood glucose and supports digestion. Transplantation is considered in specific medical circumstances.'
  },
  {
    name: 'Cornea',
    type: 'Tissue',
    description:
      'The cornea is the transparent front surface of the eye. Corneal tissue transplantation can help restore vision in suitable patients.'
  }
]


const workflow = [
  {
    title: 'Awareness and Information',
    description:
      'Understand donation pathways, consent and applicable regulations.'
  },
  {
    title: 'Authorized Centre Referral',
    description:
      'Donation-related enquiries are directed to authorized medical institutions.'
  },
  {
    title: 'Professional Assessment',
    description:
      'Qualified professionals evaluate medical and legal requirements.'
  },
  {
    title: 'Transplant Coordination',
    description:
      'Authorized organizations coordinate the official transplant process.'
  },
  {
    title: 'Regulated Allocation',
    description:
      'Allocation decisions are made through applicable official systems.'
  }
]


const organizations = [
  {
    name: 'NOTTO',
    fullName:
      'National Organ and Tissue Transplant Organization',
    description:
      'National-level coordination, information and transplant-related resources.'
  },
  {
    name: 'ROTTO',
    fullName:
      'Regional Organ and Tissue Transplant Organization',
    description:
      'Regional coordination within the organ transplantation network.'
  },
  {
    name: 'SOTTO',
    fullName:
      'State Organ and Tissue Transplant Organization',
    description:
      'State-level coordination of organ and tissue transplantation activities.'
  }
]


const statusColors = {
  'Awaiting Review': '#f59e0b',
  'Under Assessment': '#3b82f6',
  'Referred to Centre': '#14b8a6'
}


const loadOrgans = signal => get('/organs', signal)


function ReferralDashboard() {

  const remote = useRemote(loadOrgans)

  const [organ, setOrgan] = useState('All')
  const [state, setState] = useState('All')
  const [city, setCity] = useState('All')
  const [status, setStatus] = useState('All')

  if (!remote.data || remote.error) {
    return (
      <Feedback
        loading={remote.loading}
        error={remote.error}
        retry={remote.refresh}
      />
    )
  }

  const {
    summary,
    records,
    byOrgan,
    byStatus
  } = remote.data

  const states = [
    ...new Set(records.map(record => record.state))
  ].sort()

  const cities = [
    ...new Set(
      records
        .filter(record =>
          state === 'All' || record.state === state
        )
        .map(record => record.city)
    )
  ].sort()

  const filtered = records.filter(record =>
    (organ === 'All' || record.organ === organ) &&
    (state === 'All' || record.state === state) &&
    (city === 'All' || record.city === city) &&
    (status === 'All' || record.status === status)
  )

  function resetFilters() {
    setOrgan('All')
    setState('All')
    setCity('All')
    setStatus('All')
  }

  function drill(nextStatus='All',nextOrgan='All') {
    resetFilters()
    setStatus(nextStatus)
    setOrgan(nextOrgan)
    scrollToSection('referral-records')
  }

  return (
    <section className="organ-section">

      <h2>Simulated Referral Dashboard</h2>

      <p className="text-muted">
        Overview of fictional referral records.
        Summary cards and charts represent the entire dataset.
      </p>

      <div className="organ-stats">

        <StatCard
          title="Total Referrals"
          value={summary.total}
          icon={ClipboardList}
          description="Synthetic records"
          onClick={()=>drill()}
          selected={status==='All'&&organ==='All'&&city==='All'&&state==='All'}
        />

        <StatCard
          title="Awaiting Review"
          value={summary.awaiting}
          icon={Clock}
          description="Pending simulated review"
          onClick={()=>drill('Awaiting Review')}
          selected={status==='Awaiting Review'&&organ==='All'&&city==='All'&&state==='All'}
          variant="warning"
        />

        <StatCard
          title="Under Assessment"
          value={summary.assessment}
          icon={Activity}
          description="Simulated assessment stage"
          onClick={()=>drill('Under Assessment')}
          selected={status==='Under Assessment'&&organ==='All'&&city==='All'&&state==='All'}
        />

        <StatCard
          title="Referred to Centre"
          value={summary.referred}
          icon={Hospital}
          description="Simulated referrals"
          onClick={()=>drill('Referred to Centre')}
          selected={status==='Referred to Centre'&&organ==='All'&&city==='All'&&state==='All'}
          variant="success"
        />

      </div>

      <div className="organ-charts">

        <article className="card organ-chart">

          <h3>Referrals by Organ or Tissue</h3>

          <ResponsiveContainer width="100%" height={280}>

            <BarChart data={byOrgan}>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
              />

              <XAxis
                dataKey="organ"
                tick={{
                  fill: 'var(--text-muted)',
                  fontSize: 12
                }}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fill: 'var(--text-muted)' }}
              />

              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)'
                }}
                itemStyle={{ color: 'var(--text)' }}
              />

              <Bar
                onClick={(_,index)=>drill('All',byOrgan[index].organ)}
                cursor="pointer"
                dataKey="referrals"
                name="Referrals"
                fill="#be123c"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>
          <ChartChoices label="View referrals by organ" items={byOrgan.map(r=>({key:r.organ,label:r.organ}))} onSelect={organ=>drill('All',organ)}/>
        </article>

        <article className="card organ-chart">

          <h3>Referral Status Distribution</h3>

          <ResponsiveContainer width="100%" height={280}>

            <PieChart>

              <Pie
                onClick={(_,index)=>drill(byStatus[index].status)}
                cursor="pointer"
                data={byStatus}
                dataKey="referrals"
                nameKey="status"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={4}
              >

                {byStatus.map(record => (
                  <Cell
                    key={record.status}
                    fill={
                      statusColors[record.status]
                      || '#94a3b8'
                    }
                  />
                ))}

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>
          <ChartChoices label="View referrals by status" items={byStatus.map(r=>({key:r.status,label:r.status}))} onSelect={status=>drill(status)}/>
        </article>

      </div>

      <article id="referral-records" tabIndex={-1} className="card organ-table drill-target">

        <h3>Referral Records</h3>

        <div className="organ-filters">

          <select
            className="input"
            aria-label="Filter organ"
            value={organ}
            onChange={e => setOrgan(e.target.value)}
          >

            <option value="All">All Organs and Tissues</option>

            {organInformation.map(item => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}

          </select>

          <select
            className="input"
            aria-label="Filter state"
            value={state}
            onChange={e => {
              setState(e.target.value)
              setCity('All')
            }}
          >

            <option value="All">All States</option>

            {states.map(value => (
              <option key={value}>{value}</option>
            ))}

          </select>

          <select
            className="input"
            aria-label="Filter city"
            value={city}
            onChange={e => setCity(e.target.value)}
          >

            <option value="All">All Cities</option>

            {cities.map(value => (
              <option key={value}>{value}</option>
            ))}

          </select>

          <select
            className="input"
            aria-label="Filter status"
            value={status}
            onChange={e => setStatus(e.target.value)}
          >

            <option value="All">All Statuses</option>

            {Object.keys(statusColors).map(value => (
              <option key={value}>{value}</option>
            ))}

          </select>

          <button
            className="button button-secondary"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>

        <p className="text-muted" aria-live="polite">
          Showing {filtered.length} of {records.length} records
        </p>

        <Table
          headers={[
            'Reference',
            'Organ / Tissue',
            'City',
            'State',
            'Referral Centre',
            'Status',
            'Date'
          ]}
          rows={filtered.map(record => ({
            id: record.id,
            cells: [
              record.reference,
              record.organ,
              record.city,
              record.state,
              record.centre,

              <span
                className="organ-status"
                style={{
                  color: statusColors[record.status],
                  borderColor: statusColors[record.status]
                }}
              >
                {record.status}
              </span>,

              fmtDate(record.createdAt)
            ]
          }))}
        />

      </article>

    </section>
  )
}


export default function Organs() {

  const { role } = useParams()

  const [expanded, setExpanded] = useState(null)

  return (
    <div className="page organ-page">

      <Heading
        title="Organ Donation & Referral Centre"
        subtitle="Donation awareness, transplant coordination information and simulated referral analytics."
      />

      <div className="organ-hero">

        <div className="organ-hero-icon">
          <HeartPulse size={42} />
        </div>

        <div>

          <h2>Awareness. Coordination. Hope.</h2>

          <p>
            Explore organ and tissue donation pathways
            and understand the importance of authorized
            transplant coordination.
          </p>

        </div>

      </div>

      <div className="notice">
        <ShieldCheck size={18} />

        Academic simulation only. Blood Connect+ does not
        register actual transplant candidates, determine
        donor suitability or allocate organs.
      </div>

        <TransplantFinder />

        {role !== 'donor' && <ReferralDashboard />}

      <section className="organ-section">

        <h2>Organ and Tissue Donation</h2>

        <p className="text-muted">
          Select a card to learn more.
        </p>

        <div className="organ-grid">

          {organInformation.map(item => (

            <article
              key={item.name}
              className="card organ-info-card"
            >

              <div className="organ-card-icon">
                <HeartPulse size={27} />
              </div>

              <span className="organ-type">
                {item.type}
              </span>

              <h3>{item.name}</h3>

              {expanded === item.name && (
                <p className="text-muted">
                  {item.description}
                </p>
              )}

              <button
                className="button button-secondary"
                aria-expanded={expanded === item.name}
                onClick={() => setExpanded(
                  expanded === item.name
                    ? null
                    : item.name
                )}
              >
                <Info size={16} />

                {expanded === item.name
                  ? 'Show Less'
                  : 'Learn More'}
              </button>

            </article>

          ))}

        </div>

      </section>

      <section className="organ-section">

        <h2>Understanding the Referral Process</h2>

        <p className="text-muted">
          A simplified educational overview, not an
          operational transplant procedure.
        </p>

        <div className="organ-workflow">

          {workflow.map((step, index) => (

            <div
              key={step.title}
              className="organ-workflow-item"
            >

              <article className="card organ-step">

                <span className="organ-step-number">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <div>
                  <h3>{step.title}</h3>
                  <p className="text-muted">
                    {step.description}
                  </p>
                </div>

              </article>

              {index < workflow.length - 1 && (
                <ArrowDown
                  className="organ-arrow"
                  size={22}
                />
              )}

            </div>

          ))}

        </div>

      </section>

      <section className="organ-section">

        <h2>Official Transplant Coordination Network</h2>

        <div className="organ-grid">

          {organizations.map(item => (

            <article
              key={item.name}
              className="card organ-info-card"
            >

              <div className="organ-card-icon">
                <Hospital size={26} />
              </div>

              <h3>{item.name}</h3>

              <strong>{item.fullName}</strong>

              <p className="text-muted">
                {item.description}
              </p>

            </article>

          ))}

        </div>

        <a
          className="button button-secondary organ-resource"
          href="https://notto.mohfw.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Official NOTTO Information
          <ExternalLink size={16} />
        </a>

      </section>

    </div>
  )
}