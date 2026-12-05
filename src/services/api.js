const API_URL = import.meta.env.VITE_API_URL || 'https://ethiogo-api-yohannebonga.onrender.com/api'

async function request(path, options = {}) {
  const token = localStorage.getItem('opbtms_access')
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: 'Request failed' }))
    const message = body.detail || Object.values(body).flat().join(' ')
    throw new Error(message || `Request failed (${response.status})`)
  }
  return response.status === 204 ? null : response.json()
}

export const api = {
  login: (username, password) => request('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
  register: (data) => request('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  me: () => request('/auth/me/'),
  trips: (date) => request(`/trips/${date ? `?date=${encodeURIComponent(date)}` : ''}`),
  searchTrips: ({ from, to, date }) => request(`/trips/search/?${new URLSearchParams({ from, to, date })}`),
  seats: (tripId, origin, destination) => request(
    `/trips/${tripId}/seats/?${new URLSearchParams({ origin_sequence: origin, destination_sequence: destination })}`,
  ),
  routes: () => request('/routes/'),
  vehicles: () => request('/vehicles/'),
  bookings: () => request('/bookings/'),
  holdBooking: (data) => request('/bookings/hold/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  pay: (bookingId) => request(`/bookings/${bookingId}/payment/`, { method: 'POST' }),
  reports: () => request('/reports/summary/'),
  location: (tripId) => request(`/trips/${tripId}/location/`),
  exportReport: async (format = 'xlsx') => {
    const token = localStorage.getItem('opbtms_access')
    const response = await fetch(`${API_URL}/reports/export/?format=${encodeURIComponent(format)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
    if (!response.ok) {
      const body = await response.json().catch(() => ({ detail: 'Could not export report' }))
      throw new Error(body.detail || 'Could not export report')
    }
    return response.blob()
  },
}
