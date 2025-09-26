import React, { useState } from 'react'

export default function AddVehicle() {
    const [name, setName] = useState('')
    const [capacity, setCapacity] = useState('')
    const [tyres, setTyres] = useState('')
    const [msg, setMsg] = useState(null)

    async function handleSubmit(e) {
        e.preventDefault()
        setMsg('')
        try {
            const res = await fetch('http://localhost:4000/api/vehicles', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, capacityKg: Number(capacity), tyres: Number(tyres) })
            })
            const data = await res.json()
            if (res.status === 201) {
                setMsg('Vehicle added: ' + data.name)
                setName(''); setCapacity(''); setTyres('')
            } else {
                setMsg('Error: ' + (data.message || res.status))
            }
        } catch (err) {
            setMsg('Network error')
        }
    }

    return (
        <div className="card">
            <h2>Add Vehicle</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <label>Name</label>
                    <input value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div className="form-row">
                    <label>Capacity (Kg)</label>
                    <input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} required />
                </div>
                <div className="form-row">
                    <label>Tyres</label>
                    <input type="number" value={tyres} onChange={e => setTyres(e.target.value)} required />
                </div>
                <div>
                    <button className="primary" type="submit">Add Vehicle</button>
                </div>
            </form>
            {msg && <div className="toast">{msg}</div>}
        </div>
    )
}
