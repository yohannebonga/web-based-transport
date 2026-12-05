import { useEffect, useMemo, useState } from 'react'
import {
  Armchair, ArrowRight, BarChart3, Bus, CalendarDays, CheckCircle2,
  ChevronDown, Clock3, CreditCard, LayoutDashboard, LogIn, LogOut,
  MapPin, MapPinned, Menu, Route, Search, ShieldCheck, Ticket, UserRound, X,
} from 'lucide-react'
import { api } from './services/api'
import './App.css'

const cities = ['Addis Ababa', 'Bahir Dar', 'Gondar', 'Hawassa', 'Adama', 'Jimma']
const FARE_PER_SEAT = 850
const CURRENT_YEAR = new Date().getFullYear()
const sections = [
  ['Overview', LayoutDashboard],
  ['My Bookings', Ticket],
  ['Routes', Route],
  ['Vehicles', Bus],
  ['Reports', BarChart3],
  ['Tracking', MapPinned],
]

function localDate(daysFromToday = 1) {
  const date = new Date()
  date.setDate(date.getDate() + daysFromToday)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function records(data) {
  return Array.isArray(data) ? data : data?.results || []
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDate(value) {
  return new Date(value).toLocaleDateString([], { dateStyle: 'medium' })
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [dashboardSection, setDashboardSection] = useState('Overview')
  const [dashboardData, setDashboardData] = useState(null)
  const [dashboardLoading, setDashboardLoading] = useState(false)
  const [user, setUser] = useState(null)
  const [authMode, setAuthMode] = useState('')
  const [authValues, setAuthValues] = useState({ username: '', password: '', email: '', phone: '', first_name: '', last_name: '' })
  const [authLoading, setAuthLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [from, setFrom] = useState('Addis Ababa')
  const [to, setTo] = useState('Bahir Dar')
  const [date, setDate] = useState(localDate())
  const [trips, setTrips] = useState([])
  const [searched, setSearched] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [seats, setSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([])
  const [seatsLoading, setSeatsLoading] = useState(false)
  const [pendingBooking, setPendingBooking] = useState(null)
  const [bookingLoading, setBookingLoading] = useState(false)
  const [ticket, setTicket] = useState(null)
  const [trackedTrip, setTrackedTrip] = useState(null)

  const routeTitle = useMemo(() => `${from}  →  ${to}`, [from, to])

  useEffect(() => {
    const token = localStorage.getItem('opbtms_access')
    if (!token) return
    api.me().then(setUser).catch(() => {
      localStorage.removeItem('opbtms_access')
      localStorage.removeItem('opbtms_refresh')
    })
  }, [])

  async function loadDashboardSection(section) {
    setDashboardSection(section)
    setDashboardLoading(true)
    setError('')
    try {
      if (section === 'Overview') {
        const [bookings, report] = await Promise.all([api.bookings(), api.reports()])
        setDashboardData({ bookings: records(bookings), report })
      } else if (section === 'My Bookings') {
        setDashboardData(records(await api.bookings()))
      } else if (section === 'Routes') {
        setDashboardData(records(await api.routes()))
      } else if (section === 'Vehicles') {
        setDashboardData(records(await api.vehicles()))
      } else if (section === 'Reports') {
        setDashboardData(await api.reports())
      } else {
        setDashboardData(null)
      }
    } catch (requestError) {
      setDashboardData(null)
      setError(requestError.message)
    } finally {
      setDashboardLoading(false)
    }
  }

  function openDashboard() {
    setMobileOpen(false)
    if (!user) {
      setDashboardOpen(true)
      setAuthMode('login')
      setNotice('Log in to view your account dashboard.')
      return
    }
    setDashboardOpen(true)
    loadDashboardSection('Overview')
  }

  async function submitAuth(event) {
    event.preventDefault()
    setAuthLoading(true)
    setError('')
    try {
      if (authMode === 'register') {
        await api.register({ ...authValues, phone: authValues.phone || null })
      }
      const tokens = await api.login(authValues.username, authValues.password)
      localStorage.setItem('opbtms_access', tokens.access)
      if (tokens.refresh) localStorage.setItem('opbtms_refresh', tokens.refresh)
      const account = await api.me()
      setUser(account)
      setAuthMode('')
      setNotice(`Signed in as ${account.username}.`)
      setAuthValues({ username: '', password: '', email: '', phone: '', first_name: '', last_name: '' })
      if (dashboardOpen) loadDashboardSection('Overview')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setAuthLoading(false)
    }
  }

  function signOut() {
    localStorage.removeItem('opbtms_access')
    localStorage.removeItem('opbtms_refresh')
    setUser(null)
    setDashboardOpen(false)
    setNotice('You have been signed out.')
  }

  async function searchBuses(event, route = { from, to }) {
    event?.preventDefault()
    if (route.from === route.to) {
      setError('Choose two different cities.')
      return
    }
    setFrom(route.from)
    setTo(route.to)
    setSearched(true)
    setSearchLoading(true)
    setError('')
    setTrips([])
    try {
      setTrips(records(await api.searchTrips({ ...route, date })))
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSearchLoading(false)
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  async function openSeats(trip) {
    setSeats([])
    setSelectedSeats([])
    setPendingBooking(null)
    setSeatsLoading(true)
    setError('')
    try {
      const stops = trip.stops || []
      const origin = stops.find((stop) => stop.city.toLowerCase() === from.toLowerCase())?.sequence || 1
      const destination = stops.find((stop) => stop.city.toLowerCase() === to.toLowerCase())?.sequence || origin + 1
      setSelectedTrip({ ...trip, originSequence: origin, destinationSequence: destination })
      setSeats(records(await api.seats(trip.id, origin, destination)))
    } catch (requestError) {
      setSelectedTrip(trip)
      setError(requestError.message)
    } finally {
      setSeatsLoading(false)
    }
  }

  async function continueBooking() {
    if (!user) {
      setAuthMode('login')
      setNotice('Log in or register to reserve your selected seats.')
      return
    }
    setBookingLoading(true)
    setError('')
    try {
      let booking = pendingBooking
      if (!booking) {
        booking = await api.holdBooking({
          trip_id: selectedTrip.id,
          seat_ids: selectedSeats,
          origin_sequence: selectedTrip.originSequence,
          destination_sequence: selectedTrip.destinationSequence,
          fare_per_seat: FARE_PER_SEAT,
        })
        setPendingBooking(booking)
      }
      const payment = await api.pay(booking.id)
      if (payment.checkout_url) {
        window.location.assign(payment.checkout_url)
        return
      }
      setTicket({ ...payment.ticket, reference: booking.reference, total: booking.total_amount })
      setPendingBooking(null)
      setSelectedTrip(null)
      setNotice(`Booking ${booking.reference} confirmed. Ticket ${payment.ticket.ticket_number}.`)
      if (dashboardOpen) loadDashboardSection('My Bookings')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBookingLoading(false)
    }
  }

  async function trackTrip(tripId) {
    setError('')
    setTrackedTrip({ loading: true })
    try {
      setTrackedTrip(await api.location(tripId))
    } catch (requestError) {
      setTrackedTrip({ error: requestError.message })
    }
  }

  function showTripLocation(tripId) {
    setDashboardOpen(true)
    loadDashboardSection('Tracking')
    trackTrip(tripId)
  }

  async function exportReport(format) {
    try {
      const blob = await api.exportReport(format)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `opbtms-report.${format}`
      link.click()
      URL.revokeObjectURL(url)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function searchPopularRoute(start, end) {
    searchBuses(null, { from: start, to: end })
  }

  function toggleSeat(seatId) {
    setSelectedSeats((current) => current.includes(seatId)
      ? current.filter((id) => id !== seatId)
      : [...current, seatId])
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="EthioGo home">
          <span className="brand-mark"><Bus size={24} strokeWidth={2.4} /></span>
          <span>Ethio<span>Go</span></span>
        </a>
        <nav className={mobileOpen ? 'nav open' : 'nav'} aria-label="Main navigation">
          <a className="active" href="#top" onClick={() => setMobileOpen(false)}>Home</a>
          <a href="#routes" onClick={() => setMobileOpen(false)}>Routes</a>
          <a href="#track" onClick={() => setMobileOpen(false)}>Track Bus</a>
          <button className="nav-dashboard" onClick={openDashboard}>Dashboard</button>
          <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <button className="login" onClick={openDashboard}><UserRound size={18} /> {user.username}</button>
              <button className="register" onClick={signOut}>Log out</button>
            </>
          ) : (
            <>
              <button className="login" onClick={() => { setError(''); setAuthMode('login') }}><LogIn size={18} /> Log in</button>
              <button className="register" onClick={() => { setError(''); setAuthMode('register') }}>Register</button>
            </>
          )}
        </div>
        <button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </header>

      {notice && <div className="app-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={15} /></button></div>}
      {error && !selectedTrip && !authMode && <div className="app-error" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><X size={15} /></button></div>}

      {dashboardOpen ? (
        <main className="dashboard-shell" id="dashboard">
          <aside className="dashboard-sidebar">
            <div className="sidebar-profile">
              <span><UserRound size={18} /></span>
              <div><strong>{user?.first_name || user?.username}</strong><small>{user?.role || 'Passenger'}</small></div>
            </div>
            <nav className="sidebar-nav" aria-label="Dashboard navigation">
              {sections.map(([label, Icon]) => (
                <button key={label} className={dashboardSection === label ? 'active' : ''} onClick={() => loadDashboardSection(label)}>
                  <Icon size={18} /> {label}
                </button>
              ))}
            </nav>
            <button className="sidebar-logout" onClick={signOut}><LogOut size={18} /> Log out</button>
          </aside>
          <section className="dashboard-main">
            <header className="dashboard-header">
              <div><span className="kicker">Dashboard</span><h1>{dashboardSection}</h1></div>
              <div className="dashboard-account"><UserRound size={17} /> {user?.role || 'Passenger'}</div>
            </header>
            {dashboardLoading ? <p className="empty-state">Loading your {dashboardSection.toLowerCase()}…</p> : error ? (
              <p className="empty-state error-text">{error}</p>
            ) : dashboardSection === 'Overview' ? (
              <DashboardOverview
                user={user}
                data={dashboardData}
                onSection={loadDashboardSection}
                onTicket={() => ticket ? setNotice(`Ticket: ${ticket.ticket_number}`) : loadDashboardSection('My Bookings')}
                onTrack={showTripLocation}
              />
            ) : dashboardSection === 'My Bookings' ? (
              <BookingsView bookings={dashboardData || []} onTrack={showTripLocation} ticket={ticket} />
            ) : dashboardSection === 'Routes' ? (
              <DataList title="Routes" rows={dashboardData || []} fields={['name', 'description']} />
            ) : dashboardSection === 'Vehicles' ? (
              <DataList title="Vehicles" rows={dashboardData || []} fields={['plate_number', 'model', 'capacity', 'status']} />
            ) : dashboardSection === 'Reports' ? (
              <ReportsView report={dashboardData} onExport={exportReport} />
            ) : (
              <section className="dashboard-panel tracking-panel">
                <h2>Live bus location</h2>
                <p>Location appears here after your driver reports GPS updates for a booked trip.</p>
                {!trackedTrip && <button className="track-button" onClick={() => loadDashboardSection('My Bookings')}>Choose a booked trip</button>}
                {trackedTrip?.loading && <p>Loading latest location…</p>}
                {trackedTrip?.error && <p className="error-text">{trackedTrip.error}</p>}
                {trackedTrip?.latitude && <p>Vehicle {trackedTrip.vehicle}: {trackedTrip.latitude}, {trackedTrip.longitude} · {formatDate(trackedTrip.recorded_at)}</p>}
              </section>
            )}
          </section>
        </main>
      ) : (
        <main id="top">
          <section className="hero">
            <div className="hero-sky"></div>
            <div className="hero-copy">
              <div className="eyebrow"><span></span> Safe. Simple. Reliable.</div>
              <h1>Wherever you go,<br /><em>go with confidence.</em></h1>
              <p>Book intercity bus tickets across Ethiopia in minutes.</p>
            </div>
            <div className="bus-scene" aria-hidden="true">
              <div className="road"></div><div className="landscape mountain-one"></div><div className="landscape mountain-two"></div>
              <div className="bus"><div className="bus-roof"></div><div className="bus-windows"><i></i><i></i><i></i><i></i></div><div className="bus-door"></div><div className="wheel wheel-left"></div><div className="wheel wheel-right"></div><div className="bus-name">EthioGo</div></div>
            </div>
            <form className="search-card" onSubmit={(event) => searchBuses(event)}>
              <label><span>From</span><div className="field"><MapPin size={20} /><select value={from} onChange={(event) => setFrom(event.target.value)}>{cities.map((city) => <option key={city}>{city}</option>)}</select><ChevronDown size={16} /></div></label>
              <button type="button" className="swap" onClick={() => { setFrom(to); setTo(from) }} aria-label="Swap locations">⇄</button>
              <label><span>To</span><div className="field"><MapPin size={20} /><select value={to} onChange={(event) => setTo(event.target.value)}>{cities.map((city) => <option key={city}>{city}</option>)}</select><ChevronDown size={16} /></div></label>
              <label><span>Travel date</span><div className="field"><CalendarDays size={20} /><input type="date" min={localDate(0)} value={date} onChange={(event) => setDate(event.target.value)} required /></div></label>
              <button className="search-button" type="submit" disabled={searchLoading}><Search size={20} /> {searchLoading ? 'Searching…' : 'Search buses'}</button>
            </form>
          </section>

          {searched && (
            <section className="results" id="results">
              <div className="section-heading"><div><span className="kicker">Available buses</span><h2>{routeTitle}</h2></div><span className="trip-count">{trips.length} trips found</span></div>
              {searchLoading ? <p className="empty-state">Searching available trips…</p> : trips.length ? (
                <div className="trip-list">{trips.map((trip) => (
                  <article className="trip-card" key={trip.id}>
                    <div className="coach-icon"><Bus size={24} /></div>
                    <div className="time-block"><strong>{formatTime(trip.departure_time)}</strong><span>{from}</span><small>{formatDate(trip.departure_time)}</small></div>
                    <div className="journey-line"><span></span><i><Clock3 size={13} /></i><span></span></div>
                    <div className="time-block"><strong>{formatTime(trip.estimated_arrival)}</strong><span>{to}</span></div>
                    <div className="trip-meta"><span><Armchair size={16} /> {trip.available_seats} seats</span><span>{trip.route_name}</span></div>
                    <div className="price-block"><strong><small>ETB</small> {FARE_PER_SEAT}<small> / seat</small></strong><button onClick={() => openSeats(trip)}>Select seats</button></div>
                  </article>
                ))}</div>
              ) : <p className="empty-state">No scheduled trips were found for this route and date.</p>}
            </section>
          )}

          <section className="routes" id="routes">
            <div className="section-heading"><div><span className="kicker">Popular routes</span><h2>Most travelled destinations</h2></div><button className="text-link" onClick={() => document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' })}>Search routes <ArrowRight size={17} /></button></div>
            <div className="route-grid">
              {[
                ['Addis Ababa', 'Bahir Dar', '450 km', 'route-1'],
                ['Addis Ababa', 'Hawassa', '275 km', 'route-2'],
                ['Addis Ababa', 'Gondar', '735 km', 'route-3'],
              ].map(([start, end, distance, style]) => (
                <article className={`route-card ${style}`} key={end}>
                  <div className="route-overlay"></div>
                  <div className="route-content"><span className="distance">{distance}</span><h3>{start} <ArrowRight size={19} /> {end}</h3><button onClick={() => searchPopularRoute(start, end)}>Find buses</button></div>
                </article>
              ))}
            </div>
          </section>
          <section className="benefits" id="about">
            <div className="benefit"><span><ShieldCheck /></span><div><h3>Safe & secure</h3><p>Verified trips and secure payments.</p></div></div>
            <div className="benefit"><span><Ticket /></span><div><h3>Easy booking</h3><p>Choose a seat and pay in minutes.</p></div></div>
            <div className="benefit"><span><CreditCard /></span><div><h3>Flexible payment</h3><p>Telebirr and Chapa payment options.</p></div></div>
            <div className="benefit"><span><Clock3 /></span><div><h3>Live updates</h3><p>Track your bus in real time.</p></div></div>
          </section>
          <section className="track-banner" id="track">
            <div><span className="kicker">Know where you are</span><h2>Follow your journey live</h2><p>Get real-time bus location and arrival updates from departure to destination.</p></div>
            <button onClick={() => { if (!user) { setAuthMode('login'); setNotice('Log in to track one of your booked trips.') } else { setDashboardOpen(true); loadDashboardSection('My Bookings') } }}>Track a bus <ArrowRight size={18} /></button>
          </section>
        </main>
      )}

      {selectedTrip && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Seat selection">
          <div className="seat-modal">
            <button className="close-modal" onClick={() => setSelectedTrip(null)} aria-label="Close"><X /></button>
            <div className="modal-heading"><div><span className="kicker">Select your seats</span><h2>{from} → {to}</h2></div><span className="modal-time">{formatTime(selectedTrip.departure_time)}</span></div>
            <p className="fare-note">ETB {FARE_PER_SEAT} per seat · {selectedTrip.route_name}</p>
            {seatsLoading ? <p className="empty-state">Checking seat availability…</p> : (
              <div className="bus-layout"><div className="seat-grid">
                {seats.map((seat) => (
                  <button key={seat.id} className={`seat ${selectedSeats.includes(seat.id) ? 'chosen' : ''} ${seat.available ? '' : 'taken'}`} disabled={!seat.available} onClick={() => toggleSeat(seat.id)} aria-label={`Seat ${seat.seat_number}${seat.available ? '' : ', unavailable'}`}>{seat.seat_number}</button>
                ))}
              </div></div>
            )}
            {error && <p className="error-text" role="alert">{error}</p>}
            {!seatsLoading && !seats.length && <p className="empty-state">Seat availability could not be loaded.</p>}
            <div className="seat-summary">
              <div><span>Selected</span><strong>{selectedSeats.length ? selectedSeats.map((id) => seats.find((seat) => seat.id === id)?.seat_number).join(', ') : 'None'}</strong></div>
              <div><span>Total</span><strong>ETB {selectedSeats.length * FARE_PER_SEAT}</strong></div>
              <button disabled={!selectedSeats.length || bookingLoading || seatsLoading} onClick={continueBooking}>{bookingLoading ? 'Processing…' : pendingBooking ? 'Retry payment' : 'Continue to payment'}</button>
            </div>
          </div>
        </div>
      )}

      {authMode && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={authMode === 'login' ? 'Log in' : 'Register'}>
          <form className="auth-modal" onSubmit={submitAuth}>
            <button type="button" className="close-modal" onClick={() => { setAuthMode(''); setError('') }} aria-label="Close"><X /></button>
            <span className="kicker">{authMode === 'login' ? 'Welcome back' : 'Create your account'}</span>
            <h2>{authMode === 'login' ? 'Log in to EthioGo' : 'Register as a passenger'}</h2>
            {authMode === 'register' && <>
              <label>First name<input value={authValues.first_name} onChange={(event) => setAuthValues({ ...authValues, first_name: event.target.value })} /></label>
              <label>Last name<input value={authValues.last_name} onChange={(event) => setAuthValues({ ...authValues, last_name: event.target.value })} /></label>
              <label>Email<input type="email" required value={authValues.email} onChange={(event) => setAuthValues({ ...authValues, email: event.target.value })} /></label>
              <label>Phone<input type="tel" value={authValues.phone} onChange={(event) => setAuthValues({ ...authValues, phone: event.target.value })} /></label>
            </>}
            <label>Username<input autoComplete="username" required value={authValues.username} onChange={(event) => setAuthValues({ ...authValues, username: event.target.value })} /></label>
            <label>Password<input type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} required value={authValues.password} onChange={(event) => setAuthValues({ ...authValues, password: event.target.value })} /></label>
            {error && <p className="error-text" role="alert">{error}</p>}
            <button className="auth-submit" disabled={authLoading}>{authLoading ? 'Please wait…' : authMode === 'login' ? 'Log in' : 'Create account'}</button>
            <button type="button" className="auth-switch" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError('') }}>{authMode === 'login' ? 'Need an account? Register' : 'Already registered? Log in'}</button>
          </form>
        </div>
      )}

      <footer id="contact"><div className="footer-brand"><Bus size={22} /><strong>EthioGo</strong></div><p>Travel across Ethiopia with confidence.</p><span>© {CURRENT_YEAR} EthioGo</span></footer>
    </div>
  )
}

function DashboardOverview({ user, data, onSection, onTicket, onTrack }) {
  const bookings = data?.bookings || []
  const upcoming = bookings.find((booking) => booking.status === 'confirmed' || booking.status === 'pending')
  const stats = data?.report
  return (
    <>
      <div className="dashboard-stats">
        <article><span className="stat-icon coral"><Ticket /></span><div><small>My bookings</small><strong>{bookings.length}</strong></div></article>
        <article><span className="stat-icon blue"><Route /></span><div><small>Scheduled trips</small><strong>{stats?.trips ?? '—'}</strong></div></article>
        <article><span className="stat-icon gold"><Bus /></span><div><small>Active vehicles</small><strong>{stats?.vehicles ?? '—'}</strong></div></article>
        <article><span className="stat-icon green"><UserRound /></span><div><small>Signed in as</small><strong>{user?.role || 'Passenger'}</strong></div></article>
      </div>
      <div className="dashboard-grid">
        <article className="dashboard-panel booking-panel">
          <div className="panel-heading"><div><span className="kicker">Your account</span><h2>{upcoming ? 'Recent booking' : 'No bookings yet'}</h2></div><button onClick={() => onSection('My Bookings')}>View bookings</button></div>
          {upcoming ? <div className="booking-detail"><strong>{upcoming.reference}</strong><span>{upcoming.trip_info?.route_name || `Trip ${upcoming.trip}`}</span><span>Status: {upcoming.status} · ETB {upcoming.total_amount}</span><button onClick={() => onTrack(upcoming.trip)}>Track trip</button></div> : <p className="empty-state">Search for a bus to make your first booking.</p>}
          <button className="text-link" onClick={onTicket}>View ticket <ArrowRight size={16} /></button>
        </article>
        <article className="dashboard-panel">
          <div className="panel-heading"><div><span className="kicker">Explore</span><h2>Transport services</h2></div></div>
          <div className="activity-list">
            <button className="activity-row action-row" onClick={() => onSection('Routes')}><span className="activity-dot coral"></span><strong>Routes</strong><div><b>Browse active routes</b><small>See available destinations</small></div><ArrowRight size={16} /></button>
            <button className="activity-row action-row" onClick={() => onSection('Vehicles')}><span className="activity-dot blue"></span><strong>Fleet</strong><div><b>View vehicles</b><small>Current registered fleet</small></div><ArrowRight size={16} /></button>
          </div>
        </article>
      </div>
    </>
  )
}

function BookingsView({ bookings, onTrack, ticket }) {
  return (
    <section className="dashboard-panel data-panel">
      <div className="panel-heading"><div><span className="kicker">Your account</span><h2>Booking history</h2></div></div>
      {ticket && <p className="ticket-confirmation"><CheckCircle2 size={17} /> Current session ticket: {ticket.ticket_number} · {ticket.reference}</p>}
      {bookings.length ? <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Trip</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>{bookings.map((booking) => (
        <tr key={booking.id}><td>{booking.reference}</td><td>{booking.trip_info?.route_name || booking.trip}<small className="table-subtext">{booking.trip_info?.departure_time ? formatDate(booking.trip_info.departure_time) : ''}</small></td><td>ETB {booking.total_amount}</td><td>{booking.status}</td><td><button className="small-action" onClick={() => onTrack(booking.trip)}>Track</button></td></tr>
      ))}</tbody></table></div> : <p className="empty-state">You have no bookings yet. Search for a bus to get started.</p>}
    </section>
  )
}

function DataList({ title, rows, fields }) {
  return (
    <section className="dashboard-panel data-panel">
      <div className="panel-heading"><div><span className="kicker">Live data</span><h2>{title}</h2></div></div>
      {rows.length ? <div className="table-wrap"><table><thead><tr>{fields.map((field) => <th key={field}>{field.replaceAll('_', ' ')}</th>)}</tr></thead><tbody>{rows.map((row) => (
        <tr key={row.id}>{fields.map((field) => <td key={field}>{String(row[field] ?? '—')}</td>)}</tr>
      ))}</tbody></table></div> : <p className="empty-state">No {title.toLowerCase()} are available.</p>}
    </section>
  )
}

function ReportsView({ report, onExport }) {
  if (!report) return <p className="empty-state">No report data available.</p>
  return (
    <section className="dashboard-panel data-panel">
      <div className="panel-heading"><div><span className="kicker">System summary</span><h2>Operational report</h2></div><div className="report-actions"><button onClick={() => onExport('xlsx')}>Export Excel</button><button onClick={() => onExport('pdf')}>Export PDF</button></div></div>
      <DataList title="Report metrics" rows={Object.entries(report).map(([name, value]) => ({ id: name, name, value }))} fields={['name', 'value']} />
    </section>
  )
}

export default App
