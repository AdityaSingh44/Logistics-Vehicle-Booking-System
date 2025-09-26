const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');
const { estimatedRideDurationHours } = require('../utils/duration');

// POST /api/bookings
router.post('/', async (req, res) => {
    try {
        const { vehicleId, fromPincode, toPincode, startTime, customerId } = req.body;
        if (!vehicleId || !fromPincode || !toPincode || !startTime) {
            return res.status(400).json({ message: 'Missing fields' });
        }

        // If customerId not provided, generate one (ObjectId string) so it's based on DB-like id
        let finalCustomerId = customerId;
        if (!finalCustomerId) {
            const mongoose = require('mongoose');
            finalCustomerId = new mongoose.Types.ObjectId().toString();
        }

        const vehicle = await Vehicle.findById(vehicleId);
        if (!vehicle) return res.status(404).json({ message: 'Vehicle not found' });

        const estHours = estimatedRideDurationHours(fromPincode, toPincode);
        const start = new Date(startTime);
        if (isNaN(start.getTime())) return res.status(400).json({ message: 'Invalid startTime' });
        const end = new Date(start.getTime() + estHours * 3600 * 1000);

        // Re-check conflicts
        const conflict = await Booking.exists({
            vehicleId: vehicle._id,
            $or: [
                { startTime: { $lt: end }, endTime: { $gt: start } }
            ]
        });
        if (conflict) return res.status(409).json({ message: 'Vehicle is already booked in this time window' });

        const booking = await Booking.create({ vehicleId: vehicle._id, fromPincode, toPincode, startTime: start, endTime: end, customerId: finalCustomerId });
        res.status(201).json(booking);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/bookings - list bookings (populate vehicle info)
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.find().populate('vehicleId');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE /api/bookings/:id - cancel a booking
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findById(id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        await Booking.deleteOne({ _id: id });
        res.json({ message: 'Booking cancelled' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
