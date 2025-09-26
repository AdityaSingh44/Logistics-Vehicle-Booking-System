const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');
const { estimatedRideDurationHours } = require('../utils/duration');

// POST /api/vehicles
router.post('/', async (req, res) => {
    try {
        const { name, capacityKg, tyres } = req.body;
        if (!name || typeof capacityKg !== 'number' || typeof tyres !== 'number') {
            return res.status(400).json({ message: 'Invalid input' });
        }
        const v = await Vehicle.create({ name, capacityKg, tyres });
        res.status(201).json(v);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/vehicles/available
router.get('/available', async (req, res) => {
    try {
        const capacityRequired = parseInt(req.query.capacityRequired, 10) || 0;
        const { fromPincode, toPincode, startTime } = req.query;
        if (!fromPincode || !toPincode || !startTime) {
            return res.status(400).json({ message: 'Missing query params' });
        }

        const estHours = estimatedRideDurationHours(fromPincode, toPincode);
        const start = new Date(startTime);
        if (isNaN(start.getTime())) return res.status(400).json({ message: 'Invalid startTime' });
        const end = new Date(start.getTime() + estHours * 3600 * 1000);

        // Find vehicles with sufficient capacity
        const candidates = await Vehicle.find({ capacityKg: { $gte: capacityRequired } });

        // For each candidate, ensure no overlapping bookings
        const available = [];
        for (const v of candidates) {
            const conflict = await Booking.exists({
                vehicleId: v._id,
                $or: [
                    { startTime: { $lt: end }, endTime: { $gt: start } }
                ]
            });
            if (!conflict) {
                available.push({
                    vehicle: v,
                    estimatedRideDurationHours: estHours
                });
            }
        }

        res.json(available);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
