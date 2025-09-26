import React, { useState } from 'react'

export default function SearchBook() {
    const [capacityRequired, setCapacityRequired] = useState('')
    const [fromPincode, setFromPincode] = useState('')
    const [toPincode, setToPincode] = useState('')
    const [startTime, setStartTime] = useState('')
    const [results, setResults] = useState([])
    const [msg, setMsg] = useState(null)
    const [loading, setLoading] = useState(false)
    const [bookingId, setBookingId] = useState(null)

    function toISOStringFromLocal(value) {
        // value from input type=datetime-local is like '2025-09-24T12:30'
        if (!value) return ''
        const d = new Date(value)
        return d.toISOString()
    }

    async function handleSearch(e) {
        e && e.preventDefault()
        setMsg('')
        setLoading(true)
        try {
            const iso = toISOStringFromLocal(startTime)
            const params = new URLSearchParams({ capacityRequired, fromPincode, toPincode, startTime: iso })
            const res = await fetch('http://localhost:4000/api/vehicles/available?' + params.toString())
            const data = await res.json()
            if (res.status === 200) setResults(data)
            else setMsg('Error: ' + (data.message || res.status))
        } catch (err) {
            setMsg('Network error')
        }
        setLoading(false)
    }

    async function handleBook(vehicleId, estHours) {
        setMsg('')
        setBookingId(vehicleId)
        try {
            const iso = toISOStringFromLocal(startTime)
            const res = await fetch('http://localhost:4000/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Do NOT send a hardcoded customerId; let the server generate one if needed
                body: JSON.stringify({ vehicleId, fromPincode, toPincode, startTime: iso })
            })
            const data = await res.json()
            if (res.status === 201) {
                // show friendly success message and display server-generated customerId (if any)
                const cust = data.customerId ? ' Customer ID: ' + data.customerId : ''
                setMsg('Vehicle booked successfully. Booking ID: ' + data._id + cust)
                // remove the booked vehicle from current results so it cannot be booked again immediately
                setResults(prev => prev.filter(item => String(item.vehicle._id) !== String(vehicleId)))
                // clear booking spinner after a moment
                setTimeout(() => setMsg(null), 5000)
            } else {
                setMsg('Error: ' + (data.message || res.status))
            }
        } catch (err) {
            setMsg('Network error')
        }
        setBookingId(null)
    }

    return (
        <div className="container">
            <div className="card">
                <h2>Search & Book</h2>
                <form onSubmit={handleSearch}>
                    <div className="form-row">
                        <label>Capacity Required</label>
                        <input type="number" value={capacityRequired} onChange={e => setCapacityRequired(e.target.value)} required />
                    </div>
                    <div className="form-row">
                        <label>From Pincode</label>
                        <input value={fromPincode} onChange={e => setFromPincode(e.target.value)} required />
                    </div>
                    <div className="form-row">
                        <label>To Pincode</label>
                        <input value={toPincode} onChange={e => setToPincode(e.target.value)} required />
                    </div>
                    <div className="form-row">
                        <label>Start Time</label>
                        <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                    </div>
                    <div>
                        <button className="primary" type="submit" disabled={loading}>{loading ? 'Searching...' : 'Search Availability'}</button>
                    </div>
                </form>

                {msg && <div style={{ marginTop: 10 }} className="toast">{msg}</div>}
            </div>

            <div className="card">
                <h3>Results</h3>
                {results.length === 0 && <div className="muted">No vehicles found</div>}
                <ul className="results-list">
                    {results.map(r => (
                        <li key={r.vehicle._id} className="result-item">
                            <div>
                                <div><strong>{r.vehicle.name}</strong></div>
                                <div className="result-meta small">Capacity: {r.vehicle.capacityKg} • Tyres: {r.vehicle.tyres} • Est: {r.estimatedRideDurationHours}h</div>
                            </div>
                            <div>
                                <button className="book-btn" onClick={() => handleBook(r.vehicle._id, r.estimatedRideDurationHours)} disabled={bookingId === r.vehicle._id || loading}>
                                    {bookingId === r.vehicle._id ? 'Booking...' : 'Book Now'}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
