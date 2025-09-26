import React, { useState } from 'react'
import AddVehicle from './components/AddVehicle'
import SearchBook from './components/SearchBook'
import Bookings from './components/Bookings'

export default function App() {
    const [page, setPage] = useState('search');
    return (
        <div className="app">
            <div className="nav">
                <div className="brand">FleetLink</div>
                <div className="nav-buttons">
                    <button className="ghost" onClick={() => setPage('search')}>Search & Book</button>
                    <button className="ghost" onClick={() => setPage('add')}>Add Vehicle</button>
                    <button className="ghost" onClick={() => setPage('bookings')}>Bookings</button>
                </div>
            </div>

            <div>
                {page === 'search' ? <SearchBook /> : page === 'add' ? <AddVehicle /> : <Bookings />}
            </div>

            <div className="footer">FleetLink — Simple logistics booking system</div>
        </div>
    )
}
