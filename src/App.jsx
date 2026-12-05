import { useMemo, useState } from 'react'
import {
  Armchair, ArrowRight, Bus, CalendarDays, ChevronDown, Clock3,
  CreditCard, MapPin, Menu, Search, ShieldCheck, Ticket, UserRound,
  X, LayoutDashboard, Users, Route, CalendarClock, MapPinned,
  BarChart3, Settings, Bell, LogOut, Plus, CheckCircle2
} from 'lucide-react'
import './App.css'

const cities = ['Addis Ababa', 'Bahir Dar', 'Gondar', 'Hawassa', 'Adama', 'Jimma']

const trips = [
  { id: 1, from: 'Addis Ababa', to: 'Bahir Dar', depart: '06:30 AM', arrive: '12:45 PM', duration: '6h 15m', price: 850, seats: 18, type: 'Luxury Coach', color: '#ed7b55' },
  { id: 2, from: 'Addis Ababa', to: 'Bahir Dar', depart: '09:15 AM', arrive: '03:30 PM', duration: '6h 15m', price: 780, seats: 24, type: 'Standard Coach', color: '#4d6bb3' },
  { id: 3, from: 'Addis Ababa', to: 'Bahir Dar', depart: '02:00 PM', arrive: '08:20 PM', duration: '6h 20m', price: 920, seats: 11, type: 'Premium Coach', color: '#28766f' },
]

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [activeRole, setActiveRole] = useState('Passenger')
  const [from, setFrom] = useState('Addis Ababa')
  const [to, setTo] = useState('Bahir Dar')
  const [date, setDate] = useState('2026-12-12')
  const [searched, setSearched] = useState(false)
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [selectedSeats, setSelectedSeats] = useState([])

  const routeTitle = useMemo(() => `${from}  →  ${to}`, [from, to])
  const toggleSeat = (seat) => {
    setSelectedSeats((current) =>
      current.includes(seat) ? current.filter((item) => item !== seat) : [...current, seat]
    )
  }

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="EthioGo home">
          <span className="brand-mark"><Bus size={24} strokeWidth={2.4} /></span>
          <span>Ethio<span>Go</span></span>
        </a>

        <nav className={mobileOpen ? 'nav open' : 'nav'} aria-label="Main navigation">
          <a className="active" href="#top">Home</a>
          <a href="#routes" onClick={() => setMobileOpen(false)}>Routes</a>
          <a href="#track" onClick={() => setMobileOpen(false)}>Track Bus</a>
          <button className="nav-dashboard" onClick={() => { setDashboardOpen(true); setMobileOpen(false) }}>Dashboard</button>
          <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
        </nav>

        <div className="header-actions">
          <button className="language">EN <ChevronDown size={15} /></button>
          <button className="login" onClick={() => setDashboardOpen(true)}><UserRound size={18} /> Log in</button>
          <button className="register">Register</button>
        </div>
        <button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </header>

      {dashboardOpen ? (
        <main className="dashboard-shell" id="dashboard">
          <aside className="dashboard-sidebar">
            <div className="sidebar-profile">
              <span><UserRound size={18} /></span>
              <div><strong>Dawit Alemu</strong><small>{activeRole}</small></div>
            </div>
            <nav className="sidebar-nav" aria-label="Dashboard navigation">
              {[
                ['Overview', LayoutDashboard],
                ['My Bookings', Ticket],
                ['Routes', Route],
                ['Vehicles', Bus],
                ['Users', Users],
                ['Reports', BarChart3],
                ['Tracking', MapPinned],
              ].map(([label, Icon]) => (
                <button key={label} className={label === 'Overview' ? 'active' : ''}>
                  <Icon size={18} /> {label}
                </button>
              ))}
            </nav>
            <button className="sidebar-logout" onClick={() => setDashboardOpen(false)}>
              <LogOut size={18} /> Back to website
            </button>
          </aside>

          <section className="dashboard-main">
            <header className="dashboard-header">
              <div>
                <span className="kicker">Dashboard</span>
                <h1>{activeRole} overview</h1>
              </div>
              <div className="dashboard-tools">
                <div className="role-switcher">
                  {['Passenger', 'Manager', 'Administrator', 'Ticket Officer', 'Driver'].map((role) => (
                    <button key={role} className={activeRole === role ? 'active' : ''} onClick={() => setActiveRole(role)}>
                      {role}
                    </button>
                  ))}
                </div>
                <button className="notification-button" aria-label="Notifications"><Bell size={19} /><span>3</span></button>
              </div>
            </header>

            {activeRole === 'Passenger' ? (
              <>
                <div className="dashboard-stats">
                  <article><span className="stat-icon coral"><Ticket /></span><div><small>Upcoming trips</small><strong>2</strong></div></article>
                  <article><span className="stat-icon blue"><CheckCircle2 /></span><div><small>Completed trips</small><strong>14</strong></div></article>
                  <article><span className="stat-icon gold"><CreditCard /></span><div><small>Payment balance</small><strong>ETB 1,240</strong></div></article>
                </div>
                <div className="dashboard-grid">
                  <article className="dashboard-panel booking-panel">
                    <div className="panel-heading"><div><span className="kicker">Next journey</span><h2>Upcoming booking</h2></div><button>View ticket</button></div>
                    <div className="ticket-preview">
                      <div><small>FROM</small><strong>Addis Ababa</strong><span>06:30 AM</span></div>
                      <div className="ticket-route"><span></span><Bus size={19} /><span></span></div>
                      <div><small>TO</small><strong>Bahir Dar</strong><span>12:45 PM</span></div>
                    </div>
                    <div className="ticket-meta"><span><b>Seat</b> A14</span><span><b>Bus</b> 3-28749</span><span><b>Booking</b> EG-8842</span></div>
                  </article>
                  <article className="dashboard-panel">
                    <div className="panel-heading"><div><span className="kicker">Live updates</span><h2>Bus status</h2></div></div>
                    <div className="track-status">
                      <span className="live-dot"></span>
                      <div><strong>On the way</strong><p>Last update 2 minutes ago</p></div>
                      <strong>Debre Markos</strong>
                    </div>
                    <button className="track-button"><MapPinned size={17} /> Track live location</button>
                  </article>
                </div>
              </>
            ) : (
              <>
                <div className="dashboard-stats">
                  <article><span className="stat-icon blue"><Bus /></span><div><small>Total vehicles</small><strong>{activeRole === 'Ticket Officer' ? '48' : '36'}</strong></div></article>
                  <article><span className="stat-icon coral"><Ticket /></span><div><small>Today’s bookings</small><strong>{activeRole === 'Driver' ? '1' : '284'}</strong></div></article>
                  <article><span className="stat-icon gold"><CreditCard /></span><div><small>Today’s revenue</small><strong>ETB 96,800</strong></div></article>
                  <article><span className="stat-icon green"><Users /></span><div><small>Active staff</small><strong>{activeRole === 'Administrator' ? '22' : '18'}</strong></div></article>
                </div>
                <div className="dashboard-grid">
                  <article className="dashboard-panel">
                    <div className="panel-heading"><div><span className="kicker">{activeRole === 'Driver' ? 'Assigned trip' : 'Operations'}</span><h2>{activeRole === 'Driver' ? 'Today’s schedule' : 'Recent activity'}</h2></div><button><Plus size={15} /> {activeRole === 'Manager' ? 'New trip' : 'View all'}</button></div>
                    <div className="activity-list">
                      {[
                        ['06:30', 'Addis Ababa → Bahir Dar', activeRole === 'Driver' ? 'Your assigned trip' : 'Departed', 'coral'],
                        ['09:15', 'Addis Ababa → Hawassa', 'In progress', 'blue'],
                        ['14:00', 'Adama → Addis Ababa', 'Scheduled', 'gold'],
                      ].map(([time, route, status, color]) => (
                        <div className="activity-row" key={time}><span className={`activity-dot ${color}`}></span><strong>{time}</strong><div><b>{route}</b><small>{status}</small></div><ArrowRight size={16} /></div>
                      ))}
                    </div>
                  </article>
                  <article className="dashboard-panel">
                    <div className="panel-heading"><div><span className="kicker">Performance</span><h2>Weekly revenue</h2></div></div>
                    <div className="chart" aria-label="Weekly revenue chart">
                      {[52, 68, 48, 82, 66, 94, 72].map((height, index) => <div key={index}><span style={{ height: `${height}%` }}></span><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][index]}</small></div>)}
                    </div>
                  </article>
                </div>
              </>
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
            <div className="road"></div>
            <div className="landscape mountain-one"></div>
            <div className="landscape mountain-two"></div>
            <div className="bus">
              <div className="bus-roof"></div>
              <div className="bus-windows">
                <i></i><i></i><i></i><i></i>
              </div>
              <div className="bus-door"></div>
              <div className="wheel wheel-left"></div>
              <div className="wheel wheel-right"></div>
              <div className="bus-name">EthioGo</div>
            </div>
          </div>

          <form className="search-card" onSubmit={(event) => { event.preventDefault(); setSearched(true); document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }) }}>
            <label>
              <span>From</span>
              <div className="field">
                <MapPin size={20} />
                <select value={from} onChange={(event) => setFrom(event.target.value)}>
                  {cities.map((city) => <option key={city}>{city}</option>)}
                </select>
                <ChevronDown size={16} />
              </div>
            </label>
            <button type="button" className="swap" onClick={() => { setFrom(to); setTo(from) }} aria-label="Swap locations">⇄</button>
            <label>
              <span>To</span>
              <div className="field">
                <MapPin size={20} />
                <select value={to} onChange={(event) => setTo(event.target.value)}>
                  {cities.map((city) => <option key={city}>{city}</option>)}
                </select>
                <ChevronDown size={16} />
              </div>
            </label>
            <label>
              <span>Travel date</span>
              <div className="field">
                <CalendarDays size={20} />
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              </div>
            </label>
            <button className="search-button" type="submit"><Search size={20} /> Search buses</button>
          </form>
        </section>

        {searched && (
          <section className="results" id="results">
            <div className="section-heading">
              <div>
                <span className="kicker">Available buses</span>
                <h2>{routeTitle}</h2>
              </div>
              <span className="trip-count">{trips.length} trips found</span>
            </div>
            <div className="trip-list">
              {trips.map((trip) => (
                <article className="trip-card" key={trip.id}>
                  <div className="coach-icon" style={{ background: trip.color }}><Bus size={24} /></div>
                  <div className="time-block">
                    <strong>{trip.depart}</strong>
                    <span>{trip.from}</span>
                  </div>
                  <div className="journey-line"><span></span><i>{trip.duration}</i><span></span></div>
                  <div className="time-block">
                    <strong>{trip.arrive}</strong>
                    <span>{trip.to}</span>
                  </div>
                  <div className="trip-meta">
                    <span><Armchair size={16} /> {trip.seats} seats</span>
                    <span>{trip.type}</span>
                  </div>
                  <div className="price-block">
                    <strong><small>ETB</small> {trip.price}</strong>
                    <button onClick={() => { setSelectedTrip(trip); setSelectedSeats([]) }}>Select seats</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="routes" id="routes">
          <div className="section-heading">
            <div>
              <span className="kicker">Popular routes</span>
              <h2>Most travelled destinations</h2>
            </div>
            <button className="text-link">View all routes <ArrowRight size={17} /></button>
          </div>
          <div className="route-grid">
            {[
              ['Addis Ababa', 'Bahir Dar', '450 km', '850'],
              ['Addis Ababa', 'Hawassa', '275 km', '520'],
              ['Addis Ababa', 'Gondar', '735 km', '980'],
            ].map(([start, end, distance, fare], index) => (
              <article className={`route-card route-${index + 1}`} key={end}>
                <div className="route-overlay"></div>
                <div className="route-content">
                  <span className="distance">{distance}</span>
                  <h3>{start} <ArrowRight size={19} /> {end}</h3>
                  <div><span>From</span><strong>ETB {fare}</strong></div>
                </div>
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
          <div>
            <span className="kicker">Know where you are</span>
            <h2>Follow your journey live</h2>
            <p>Get real-time bus location and arrival updates from departure to destination.</p>
          </div>
          <button>Track a bus <ArrowRight size={18} /></button>
        </section>
      </main>
      )}

      {selectedTrip && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Seat selection">
          <div className="seat-modal">
            <button className="close-modal" onClick={() => setSelectedTrip(null)} aria-label="Close"><X /></button>
            <div className="modal-heading">
              <div>
                <span className="kicker">Select your seats</span>
                <h2>{selectedTrip.from} → {selectedTrip.to}</h2>
              </div>
              <span className="modal-time">{selectedTrip.depart}</span>
            </div>
            <div className="bus-layout">
              <div className="seat-grid">
                {Array.from({ length: 20 }, (_, index) => index + 1).map((seat) => (
                  <button
                    key={seat}
                    className={`seat ${selectedSeats.includes(seat) ? 'chosen' : ''} ${[3, 8, 12, 17].includes(seat) ? 'taken' : ''}`}
                    disabled={[3, 8, 12, 17].includes(seat)}
                    onClick={() => toggleSeat(seat)}
                    aria-label={`Seat ${seat}`}
                  >{seat}</button>
                ))}
              </div>
            </div>
            <div className="seat-summary">
              <div><span>Selected</span><strong>{selectedSeats.length ? selectedSeats.join(', ') : 'None'}</strong></div>
              <div><span>Total</span><strong>ETB {selectedSeats.length * selectedTrip.price}</strong></div>
              <button disabled={!selectedSeats.length}>Continue to payment</button>
            </div>
          </div>
        </div>
      )}

      <footer id="contact">
        <div className="footer-brand"><Bus size={22} /><strong>EthioGo</strong></div>
        <p>Travel across Ethiopia with confidence.</p>
        <span>© 2026 EthioGo</span>
      </footer>
    </div>
  )
}

export default App
