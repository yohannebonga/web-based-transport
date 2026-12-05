const API_URL = '/api'

async function request(path, options = {}) {
  const token = localStorage.getItem('opbtms_access')
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(body.detail || 'Request failed')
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
  vehicles: () => request('/vehicles/'),
  bookings: () => request('/bookings/'),
  holdBooking: (data) => request('/bookings/hold/', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  pay: (bookingId) => request(`/bookings/${bookingId}/payment/`, { method: 'POST' }),
  verifyTicket: (ticketNumber) => request('/tickets/verify/', {
    method: 'POST',
    body: JSON.stringify({ ticket_number: ticketNumber }),
  }),
  reports: () => request('/reports/summary/'),
}
