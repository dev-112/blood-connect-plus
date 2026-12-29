// Keep the URL the source of truth for directory filters and shared links.
export function directoryUrl(role, page, filters = {}, section = '') {
  const search = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value != null && value !== '') search.set(key, String(value))
  })
  return `/portal/${role}/${page}${search.size ? '?' + search : ''}${section ? '#' + section : ''}`
}

export function updateFilters(current, changes) {
  const next = new URLSearchParams(current)
  Object.entries(changes).forEach(([key, value]) => {
    if (value == null || value === '') next.delete(key)
    else next.set(key, String(value))
  })
  return next
}

export function requestLocation(request) {
  return `${request.city ?? 'Unknown'}, ${request.state ?? 'Unknown'}`
}

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
export function monthKey(label) {
  const [month, year] = label.split(' ')
  const number = months.indexOf(month) + 1
  return number && /^\d{4}$/.test(year) ? `${year}-${String(number).padStart(2, '0')}` : ''
}

export function filterRequests(rows, params) {
  const query = (params.get('search') || '').trim().toLowerCase()
  const exact = (key, value) => !params.get(key) || params.get(key) === value
  return rows.filter(r =>
    [r.requesterName, r.hospital, r.city, r.state, r.id].join(' ').toLowerCase().includes(query) &&
    exact('group', r.bloodGroup) &&
    exact('urgency', r.urgency ?? 'Unknown') &&
    exact('status', r.status ?? 'Unknown') &&
    exact('month', r.createdAt?.slice(0, 7)) &&
    exact('location', requestLocation(r)) &&
    exact('id', String(r.id))
  )
}

export function scrollToSection(id) {
  requestAnimationFrame(() => {
    const target = document.getElementById(id)
    if (!target) return
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'start', behavior: 'auto' })
  })
}
