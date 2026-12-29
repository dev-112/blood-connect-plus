import { useState, useEffect } from 'react'
import { Hospital, MapPin, Search } from 'lucide-react'
import { get } from '../services/api'
import './TransplantFinder.css'

const ORGANS = [
  'Kidney',
  'Liver',
  'Heart',
  'Lungs',
  'Pancreas',
  'Cornea'
]

export default function TransplantFinder() {
  const [locations, setLocations] = useState([])
  const [location, setLocation] = useState('')
  const [organ, setOrgan] = useState('Kidney')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    get('/transplants/locations', controller.signal)
      .then(data => {
        setLocations(data)

        const initial =
          data.find(item => item.city === 'Pune') || data[0]

        if (initial) {
          setLocation(`${initial.city}|${initial.state}`)
        }
      })
      .catch(err => {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      })

    return () => controller.abort()
  }, [])

  async function discover(event) {
    event.preventDefault()

    if (!location) return

    setLoading(true)
    setError('')
    setResults(null)

    const [city, state] = location.split('|')

    const params = new URLSearchParams({
      organ,
      city,
      state
    })

    try {
      const data = await get(
        `/transplants/discover?${params}`
      )

      setResults(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card transplant-finder">

      <div className="transplant-heading">
        <Hospital size={26} />

        <div>
          <h2>Transplant Centre Discovery</h2>

          <p className="text-muted">
            Explore fictional transplant centres by
            capability and geographical proximity.
          </p>
        </div>
      </div>

      <div className="transplant-notice">
        Academic simulation only. All facilities and
        capabilities are fictional. Results are not
        medical recommendations.
      </div>

      <form
        className="transplant-form"
        onSubmit={discover}
      >
        <label>
          Organ / Tissue

          <select
            value={organ}
            onChange={e => setOrgan(e.target.value)}
          >
            {ORGANS.map(item => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          Simulated Location

          <select
            value={location}
            onChange={e => setLocation(e.target.value)}
          >
            {locations.map(item => (
              <option
                key={`${item.city}|${item.state}`}
                value={`${item.city}|${item.state}`}
              >
                {item.city}, {item.state}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="button button-primary"
          disabled={loading || !location}
        >
          <Search size={18} />

          {loading ? 'Searching...' : 'Find Centres'}
        </button>
      </form>

      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}

      {results && (
        <div className="transplant-results">

          <h3>
            {results.totalMatches} matching fictional centres
          </h3>

          <p className="text-muted">
            {results.organ} capability ·
            {' '}{results.origin.city} ·
            Sorted by geographical distance
          </p>

          {results.centres.length === 0 && (
            <p>No matching fictional centres found.</p>
          )}

          <div className="transplant-results-grid">

            {results.centres.map(centre => (
              <article
                className="transplant-centre"
                key={centre.id}
              >

                <div className="transplant-centre-header">
                  <Hospital size={22} />

                  <div>
                    <h3>{centre.name}</h3>
                    <small>{centre.code}</small>
                  </div>
                </div>

                <div className="transplant-location">
                  <MapPin size={16} />
                  {centre.city}, {centre.state}
                </div>

                <div className="transplant-distance">
                  {centre.distanceKm === 0
                    ? 'Same city'
                    : `${centre.distanceKm.toFixed(1)} km`}
                </div>

                <p className="text-muted">
                  Simulated capabilities
                </p>

                <div className="transplant-capabilities">

                  {centre.capabilities.map(item => (
                    <span
                      key={item}
                      className={
                        item === results.organ
                          ? 'capability selected'
                          : 'capability'
                      }
                    >
                      {item}
                    </span>
                  ))}

                </div>
              </article>
            ))}

          </div>

          <p className="text-muted">
            Distances are approximate straight-line
            city-centre distances, not road distances.
          </p>

        </div>
      )}

    </section>
  )
}