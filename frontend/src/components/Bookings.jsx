import React, { useEffect, useState } from 'react'

export default function Bookings() {
    const [bookings, setBookings] = useState([])
    const [msg, setMsg] = useState(null)

    async function load() {
        try {
            const res = await fetch('http://localhost:4000/api/bookings')
            const data = await res.json()
            setBookings(data)
        } catch (err) {
            setMsg('Failed to load bookings')
        }
    }

    useEffect(() => { load() }, [])

    async function cancel(id) {
        try {
            const res = await fetch('http://localhost:4000/api/bookings/' + id, { method: 'DELETE' })
            if (res.ok) {
                setMsg('Cancelled')
                load()
            } else {
                setMsg('Failed to cancel')
            }
        } catch (err) {
            setMsg('Network error')
        }
    }

    return (
        <div className="card">
            <h2>Bookings</h2>
            {msg && <div className="toast">{msg}</div>}
            <ul className="bookings-list">
                {bookings.map(b => (
                    <li key={b._id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div><strong>{b.vehicleId?.name || 'Unknown vehicle'}</strong></div>
                                <div className="muted small">From: {b.fromPincode} • To: {b.toPincode}</div>
                                <div className="muted small">Start: {new Date(b.startTime).toLocaleString()} — End: {new Date(b.endTime).toLocaleString()}</div>
                                <div className="muted small">Customer: {b.customerId}</div>
                            </div>
                            <div>
                                <button className="ghost" onClick={() => cancel(b._id)}>Cancel</button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}
