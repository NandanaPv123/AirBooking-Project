import { useState } from 'react'
import './App.css'

// AUTOMATIC JWT TOKEN REFRESH
const apiFetch = async (url, options = {}) => {
  let access = localStorage.getItem('access')

  const sendRequest = (token) => fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  })

  let response = await sendRequest(access)

  if (response.status === 401) {
    const refresh = localStorage.getItem('refresh')

    if (!refresh) {
      localStorage.removeItem('access')
      localStorage.removeItem('refresh')
      return response
    }

    try {
      const refreshResponse = await fetch(
        'http://127.0.0.1:8000/api/token/refresh/',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh })
        }
      )

      if (refreshResponse.ok) {
        const data = await refreshResponse.json()
        access = data.access
        localStorage.setItem('access', access)
        response = await sendRequest(access)
      } else {
        localStorage.removeItem('access')
        localStorage.removeItem('refresh')
      }
    } catch {
      return response
    }
  }

  return response
}

function App() {
  // LIVE FLIGHT STATUS
  const [liveFlightNumber, setLiveFlightNumber] = useState('')
  const [liveFlightData, setLiveFlightData] = useState(null)
  const [liveFlightError, setLiveFlightError] = useState('')

  // FLIGHT SEARCH
  const [departure, setDeparture] = useState('')
  const [arrival, setArrival] = useState('')
  const [travelDate, setTravelDate] = useState('')
  const [seats, setSeats] = useState('1')

  const [flights, setFlights] = useState([])
  const [message, setMessage] = useState('')
  const [bookingId, setBookingId] = useState(null)
  const [bookings, setBookings] = useState([])
  const [pendingUsers, setPendingUsers] = useState([])
  const [adminFlights, setAdminFlights] = useState([])

  // ADD AND EDIT FLIGHT
  const emptyFlight = {
    flight_number: '',
    airline: '',
    departure_airport: '',
    arrival_airport: '',
    departure_time: '',
    arrival_time: '',
    price: '',
    available_seats: ''
  }

  const [flightForm, setFlightForm] = useState(emptyFlight)
  const [editingFlightId, setEditingFlightId] = useState(null)

  const [page, setPage] = useState('home')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // LIVE FLIGHT STATUS
  const getLiveFlightStatus = async () => {
    setLiveFlightError('')
    setLiveFlightData(null)

    if (!liveFlightNumber.trim()) {
      setLiveFlightError('Please enter a flight number.')
      return
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/flights/live-status/?flight_iata=${encodeURIComponent(liveFlightNumber.trim())}`
      )

      const data = await response.json()

      if (!response.ok) {
        const errorMessage =
          typeof data.error === 'object'
            ? data.error?.message
            : data.error

        setLiveFlightError(errorMessage || 'Flight not found.')
        return
      }

      setLiveFlightData(data)
    } catch {
      setLiveFlightError('Unable to connect to the server.')
    }
  }

  // FLIGHT SEARCH
  const searchFlights = async () => {
    if (!departure || !arrival || !travelDate || !seats) {
      setMessage('Please enter departure, arrival, date and seats.')
      return
    }

    if (Number(seats) < 1) {
      setMessage('Please select at least one seat.')
      return
    }

    try {
      const params = new URLSearchParams({
        departure,
        arrival,
        date: travelDate,
        seats
      })

      const response = await fetch(
        `http://127.0.0.1:8000/api/flights/search/?${params}`
      )

      const data = await response.json()

      if (response.ok) {
        setFlights(data)
        setMessage(data.length ? '' : 'No matching flights found.')
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Cannot connect to server.')
    }
  }

  // USER REGISTRATION
  const register = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/register/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      })

      const data = await response.json()

      setMessage(
        response.ok
          ? 'Registration successful! Wait for admin approval.'
          : JSON.stringify(data)
      )
    } catch {
      setMessage('Registration failed.')
    }
  }

  // USER LOGIN
  const login = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()

      if (response.ok) {
        localStorage.setItem('access', data.access)
        localStorage.setItem('refresh', data.refresh)
        setMessage('Login successful!')
        setPage('home')
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Login failed.')
    }
  }

  // BOOK FLIGHT
  const bookFlight = async (flight) => {
    if (!localStorage.getItem('access')) {
      setMessage('Please login before booking.')
      setPage('login')
      return
    }

    try {
      const response = await apiFetch(
        'http://127.0.0.1:8000/api/bookings/',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            flight: flight.id,
            seats_booked: Number(seats),
            total_price: Number(flight.price) * Number(seats),
            payment_status: 'pending'
          })
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage(`Booking successful! Booking ID: ${data.id}`)
        setBookingId(data.id)
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Booking failed. Check server connection.')
    }
  }

  // PAYMENT AND CONFIRMATION
  const payBooking = async () => {
    if (!bookingId || !localStorage.getItem('access')) {
      setMessage('Please book a flight and login first.')
      return
    }

    try {
      const response = await apiFetch(
        `http://127.0.0.1:8000/api/bookings/${bookingId}/payment/`,
        { method: 'POST' }
      )

      const data = await response.json()

      if (response.ok) {
        const confirmResponse = await apiFetch(
          `http://127.0.0.1:8000/api/bookings/${bookingId}/confirm/`,
          { method: 'POST' }
        )

        const confirmData = await confirmResponse.json()

        if (confirmResponse.ok) {
          setMessage('Payment successful! Booking confirmed.')
        } else {
          setMessage(JSON.stringify(confirmData))
        }
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Payment failed.')
    }
  }

  // MY TRIPS
  const getMyTrips = async () => {
    if (!localStorage.getItem('access')) {
      setMessage('Please login to view your trips.')
      setPage('login')
      return
    }

    try {
      const response = await apiFetch(
        'http://127.0.0.1:8000/api/bookings/'
      )

      const data = await response.json()

      if (response.ok) {
        setBookings(data)
        setPage('trips')
        setMessage('')
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Unable to load bookings.')
    }
  }

  // ADMIN DASHBOARD
  const getAdminDashboard = async () => {
    if (!localStorage.getItem('access')) {
      setMessage('Please login as admin.')
      setPage('login')
      return
    }

    try {
      const [usersResponse, flightsResponse] = await Promise.all([
        apiFetch('http://127.0.0.1:8000/api/pending-users/'),
        apiFetch('http://127.0.0.1:8000/api/admin/flights/')
      ])

      const usersData = await usersResponse.json()
      const flightsData = await flightsResponse.json()

      if (usersResponse.ok && flightsResponse.ok) {
        setPendingUsers(usersData)
        setAdminFlights(flightsData)
        setPage('admin')
        setMessage('')
      } else {
        setMessage(JSON.stringify({
          users: usersData,
          flights: flightsData
        }))
      }
    } catch {
      setMessage('Unable to load admin dashboard.')
    }
  }

  // FLIGHT FORM INPUT
  const handleFlightInput = (e) => {
    setFlightForm({
      ...flightForm,
      [e.target.name]: e.target.value
    })
  }

  // ADD OR EDIT FLIGHT
  const saveFlight = async () => {
    for (const [key, value] of Object.entries(flightForm)) {
      if (!value.trim()) {
        setMessage('Please fill in all flight details.')
        return
      }
    }

    if (
      Number(flightForm.price) < 0 ||
      Number(flightForm.available_seats) < 0
    ) {
      setMessage('Price and available seats cannot be negative.')
      return
    }

    const url = editingFlightId
      ? `http://127.0.0.1:8000/api/flights/update/${editingFlightId}/`
      : 'http://127.0.0.1:8000/api/flights/'

    try {
      const response = await apiFetch(url, {
        method: editingFlightId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...flightForm,
          price: Number(flightForm.price),
          available_seats: Number(flightForm.available_seats)
        })
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(
          editingFlightId
            ? 'Flight updated successfully!'
            : 'Flight added successfully!'
        )

        setFlightForm(emptyFlight)
        setEditingFlightId(null)
        getAdminDashboard()
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Unable to save flight.')
    }
  }

  // START EDITING FLIGHT
  const startEditFlight = (flight) => {
    console.log("EDIT BUTTON CLICKED",
      flight)

    setEditingFlightId(flight.id)

    setFlightForm({
      flight_number: flight.flight_number,
      airline: flight.airline,
      departure_airport: flight.departure_airport,
      arrival_airport: flight.arrival_airport,
      departure_time: flight.departure_time.slice(0, 16),
      arrival_time: flight.arrival_time.slice(0, 16),
      price: String(flight.price),
      available_seats: String(flight.available_seats)
    })

    setMessage('Edit the flight details and click Update Flight.')
  }

  // CANCEL EDIT
  const cancelEdit = () => {
    setFlightForm(emptyFlight)
    setEditingFlightId(null)
    setMessage('')
  }

  // DELETE FLIGHT
  const deleteFlight = async (flightId) => {
    if (!window.confirm('Are you sure you want to delete this flight?')) {
      return
    }

    try {
      const response = await apiFetch(
        `http://127.0.0.1:8000/api/flights/delete/${flightId}/`,
        { method: 'DELETE' }
      )

      if (response.ok) {
        setMessage('Flight deleted successfully!')
        getAdminDashboard()
      } else {
        const data = await response.json()
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Unable to delete flight.')
    }
  }

  // APPROVE OR REJECT USER
  const updateApproval = async (userId, status) => {
    try {
      const response = await apiFetch(
        `http://127.0.0.1:8000/api/approve/${userId}/`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ approval_status: status })
        }
      )

      if (response.ok) {
        setMessage(`User ${status} successfully!`)
        getAdminDashboard()
      } else {
        const data = await response.json()
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Unable to update user approval.')
    }
  }

  // UPDATE FLIGHT STATUS
  const updateFlightStatus = async (flightId, status) => {
    try {
      const response = await apiFetch(
        `http://127.0.0.1:8000/api/admin/flights/${flightId}/status/`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      )

      const data = await response.json()

      if (response.ok) {
        setMessage(`Flight status updated to ${status}.`)
        getAdminDashboard()
      } else {
        setMessage(JSON.stringify(data))
      }
    } catch {
      setMessage('Unable to update flight status.')
    }
  }

  // LOGOUT
  const logout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setBookingId(null)
    setBookings([])
    setPendingUsers([])
    setAdminFlights([])
    setMessage('Logged out successfully!')
    setPage('home')
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2 onClick={() => setPage('home')}>AirBooking</h2>
        <div>
          <a href="#" onClick={(e) => { e.preventDefault(); setPage('home') }}>Home</a>
          <a href="#" onClick={(e) => { e.preventDefault(); setPage('login') }}>Login</a>
          <a href="#" onClick={(e) => { e.preventDefault(); getMyTrips() }}>My Trips</a>
          <a href="#" onClick={(e) => { e.preventDefault(); getAdminDashboard() }}>Admin Dashboard</a>
          <button onClick={() => setPage('register')}>Register</button>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      {/* HOME PAGE */}
      {page === 'home' && (
        <section className="hero">
          <h1>Explore the World with AirBooking</h1>
          <p>Find and book your flights easily.</p>

          <div className="search-box">
            <input
              placeholder="From"
              value={departure}
              onChange={e => setDeparture(e.target.value)}
            />
            <input
              placeholder="To"
              value={arrival}
              onChange={e => setArrival(e.target.value)}
            />
            <input
              type="date"
              value={travelDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={e => setTravelDate(e.target.value)}
            />
            <input
              type="number"
              min="1"
              placeholder="Seats"
              value={seats}
              onChange={e => setSeats(e.target.value)}
            />
            <button onClick={searchFlights}>Search Flights</button>
          </div>

          <p>{message}</p>

          {/* LIVE FLIGHT STATUS */}
          <div className="live-status">
            <h2>Live Flight Status</h2>
            <p>Check the latest available status of your flight.</p>

            <input
              type="text"
              placeholder="Enter flight number (e.g. 6E203)"
              value={liveFlightNumber}
              onChange={e => setLiveFlightNumber(e.target.value)}
            />

            <button onClick={getLiveFlightStatus}>Check Status</button>

            {liveFlightError && <p>{liveFlightError}</p>}

            {liveFlightData && (
              <div>
                <h3>Flight Information</h3>
                <pre style={{
                  whiteSpace: 'pre-wrap',
                  overflowWrap: 'anywhere',
                  textAlign: 'left',
                  background: '#ffffff',
                  padding: '15px',
                  borderRadius: '8px',
                  maxWidth: '900px',
                  margin: '15px auto'
                }}>
                  {JSON.stringify(liveFlightData, null, 2)}
                </pre>
              </div>
            )}
          </div>

          {bookingId && (
            <button onClick={payBooking}>Pay Now</button>
          )}

          {/* SEARCH RESULTS */}
          {flights.map(flight => (
            <div key={flight.id}>
              <h3>{flight.airline} - {flight.flight_number}</h3>
              <p>{flight.departure_airport} to {flight.arrival_airport}</p>
              <p>Departure: {flight.departure_time}</p>
              <p>Price per seat: ₹{flight.price}</p>
              <p>Available seats: {flight.available_seats}</p>
              <p>Status: {flight.status}</p>
              <button
                disabled={Number(flight.available_seats) < Number(seats)}
                onClick={() => bookFlight(flight)}
              >
                Book {seats} Seat(s)
              </button>
            </div>
          ))}
        </section>
      )}

      {/* REGISTRATION */}
      {page === 'register' && (
        <section className="hero">
          <h1>Create Account</h1>
          <input
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            placeholder="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <button onClick={register}>Register</button>
          <p>
            Already registered?
            <a href="#" onClick={() => setPage('login')}> Login</a>
          </p>
          <p>{message}</p>
        </section>
      )}

      {/* LOGIN */}
      {page === 'login' && (
        <section className="hero">
          <h1>Login</h1>
          <input
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          <button onClick={login}>Login</button>
          <p>
            New user?
            <a href="#" onClick={() => setPage('register')}> Register</a>
          </p>
          <p>{message}</p>
        </section>
      )}

      {/* MY TRIPS */}
      {page === 'trips' && (
        <section className="hero">
          <h1>My Trips</h1>

          {bookings.length === 0 ? (
            <p>No bookings found.</p>
          ) : (
            bookings.map(booking => (
              <div key={booking.id}>
                <h3>Booking ID: {booking.id}</h3>
                <p>Flight ID: {booking.flight}</p>
                <p>Seats: {booking.seats_booked}</p>
                <p>Total Price: ₹{booking.total_price}</p>
                <p>Payment: {booking.payment_status}</p>
              </div>
            ))
          )}
        </section>
      )}

      {/* ADMIN DASHBOARD */}
      {page === 'admin' && (
        <section className="hero">
          <h1>Admin Dashboard</h1>

          {/* USER APPROVAL */}
          <h2>Pending Users</h2>

          {pendingUsers.length === 0 ? (
            <p>No pending users found.</p>
          ) : (
            pendingUsers.map(user => (
              <div key={user.id}>
                <h3>{user.username}</h3>
                <p>{user.email}</p>
                <p>Status: {user.approval_status}</p>

                <button onClick={() => updateApproval(user.id, 'approved')}>
                  Approve
                </button>

                <button onClick={() => updateApproval(user.id, 'rejected')}>
                  Reject
                </button>
              </div>
            ))
          )}

          <hr />

          {/* ADD AND EDIT FLIGHT FORM */}
          <h2>{editingFlightId ? 'Edit Flight' : 'Add New Flight'}</h2>

          <div className="flight-form">
            <input
              name="flight_number"
              placeholder="Flight Number"
              value={flightForm.flight_number}
              onChange={handleFlightInput}
            />

            <input
              name="airline"
              placeholder="Airline"
              value={flightForm.airline}
              onChange={handleFlightInput}
            />

            <input
              name="departure_airport"
              placeholder="Departure Airport"
              value={flightForm.departure_airport}
              onChange={handleFlightInput}
            />

            <input
              name="arrival_airport"
              placeholder="Arrival Airport"
              value={flightForm.arrival_airport}
              onChange={handleFlightInput}
            />
  <label>Departure Time</label>
            <input
              type="datetime-local"
              name="departure_time"
              value={flightForm.departure_time}
              onChange={handleFlightInput}
              />
  <label>Arrival Time</label>
            <input
              type="datetime-local"
              name="arrival_time"
              value={flightForm.arrival_time}
              onChange={handleFlightInput}
            />

            <input
              type="number"
              min="0"
              name="price"
              placeholder="Price"
              value={flightForm.price}
              onChange={handleFlightInput}
            />

            <input
              type="number"
              min="0"
              name="available_seats"
              placeholder="Available Seats"
              value={flightForm.available_seats}
              onChange={handleFlightInput}
            />

            <button onClick={saveFlight}>
              {editingFlightId ? 'Update Flight' : 'Add Flight'}
            </button>

            {editingFlightId && (
              <button onClick={cancelEdit}>Cancel Edit</button>
            )}
          </div>

          <p>{message}</p>

          <hr />

          {/* MANAGE FLIGHTS */}
          <h2>Manage Flights</h2>

          {adminFlights.length === 0 ? (
            <p>No flights found.</p>
          ) : (
            adminFlights.map(flight => (
              <div key={flight.id}>
                <h3>{flight.airline} - {flight.flight_number}</h3>

                <p>
                  {flight.departure_airport} to {flight.arrival_airport}
                </p>

                <p>Departure: {flight.departure_time}</p>
                <p>Arrival: {flight.arrival_time}</p>
                <p>Price: ₹{flight.price}</p>
                <p>Available Seats: {flight.available_seats}</p>
                <p>Current Status: {flight.status}</p>

                <button onClick={() => {
                  alert("Edit button clicked")
                      startEditFlight(flight)
                    }}>
                      Edit Flight
                  </button>

                <button onClick={() => deleteFlight(flight.id)}>
                  Delete Flight
                </button>

                <p>Update Status:</p>

                <button onClick={() => updateFlightStatus(flight.id, 'on_time')}>
                  On Time
                </button>

                <button onClick={() => updateFlightStatus(flight.id, 'delayed')}>
                  Delayed
                </button>

                <button onClick={() => updateFlightStatus(flight.id, 'cancelled')}>
                  Cancelled
                </button>

                <hr />
              </div>
            ))
          )}

          <p>{message}</p>
        </section>
      )}
    </div>
  )
}
export default App