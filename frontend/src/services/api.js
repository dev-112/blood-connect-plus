const API_URL = (import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000/api' : '/api')).replace(/\/$/, '')

async function request(path, { method = 'GET', data, signal } = {}) {
  const response = await fetch(API_URL + path, {
    method, signal,
    ...(data === undefined ? {} : {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  })
  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const detail = result?.detail
    const message = typeof detail === 'string' ? detail :
      Array.isArray(detail) ? detail.map(x => x.msg).join('; ') :
      `Request failed (${response.status})`
    throw new Error(message)
  }
  return result
}
export const get = (path, signal) => request(path, {signal})
export const post = (path, data) => request(path, {method:'POST', data})
export const patch = (path, data) => request(path, {method:'PATCH', data})
export const dashboardApi = {
  getStats: signal => get('/dashboard/stats',signal),
  getMonthlyDemand: signal => get('/dashboard/monthly-demand',signal),
  getBloodGroupDemand: signal => get('/dashboard/blood-group-demand',signal),
  getRecentRequests: signal => get('/dashboard/recent-requests',signal),
}
export const donorsApi = {
  getAll: signal => get('/donors',signal),
  create: data => post('/donors',data),
  setAvailability: (id,available) => patch(`/donors/${id}/availability`,{available}),
}
export const requestsApi = {
  getAll: signal => get('/requests',signal),
  create: data => post('/requests',data),
  setStatus: (id,status) => patch(`/requests/${id}/status`,{status}),
}
export const locationsApi = {
  getStates: signal => get('/locations/states',signal),
  getCities: (state,signal) => get('/locations/cities?state='+encodeURIComponent(state),signal),
}
export const matchingApi = {
  find: (id,signal) => get('/matching/'+id,signal),
  notifications: (id,signal) => get('/matching/'+id+'/notifications',signal),
  simulate: id => post('/matching/'+id+'/notifications',{}),
}
export const analyticsApi = {getAll: signal => get('/analytics',signal), forecast: signal => get('/analytics/forecast',signal)}
