const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/index');
const Vehicle = require('../src/models/Vehicle');
const Booking = require('../src/models/Booking');

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    await Vehicle.deleteMany({});
    await Booking.deleteMany({});
});

test('POST /api/vehicles creates a vehicle', async () => {
    const res = await request(app).post('/api/vehicles').send({ name: 'Truck A', capacityKg: 1000, tyres: 6 });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Truck A');
    const v = await Vehicle.findOne({ name: 'Truck A' });
    expect(v).not.toBeNull();
});

test('GET /api/vehicles/available returns available vehicle and filters conflicts', async () => {
    const v = await Vehicle.create({ name: 'V1', capacityKg: 500, tyres: 4 });
    const startTime = new Date('2025-01-01T10:00:00Z');
    // create a booking that conflicts
    const endTime = new Date(startTime.getTime() + 2 * 3600 * 1000);
    await Booking.create({ vehicleId: v._id, fromPincode: '1000', toPincode: '1002', startTime, endTime, customerId: 'C1' });

    // search overlapping time
    const queryStart = new Date('2025-01-01T11:00:00Z').toISOString();
    const res = await request(app)
        .get('/api/vehicles/available')
        .query({ capacityRequired: 100, fromPincode: '1000', toPincode: '1003', startTime: queryStart });

    // estimated duration = abs(1003-1000)%24 = 3 hours; query start overlaps booking (11:00 to 14:00) vs booking 10:00-12:00
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    // vehicle should be filtered out due to conflict
    expect(res.body.length).toBe(0);
});

test('POST /api/bookings creates booking when available and prevents conflicts', async () => {
    const v = await Vehicle.create({ name: 'V2', capacityKg: 2000, tyres: 8 });
    const startIso = '2025-02-01T08:00:00Z';

    const res = await request(app).post('/api/bookings').send({ vehicleId: v._id.toString(), fromPincode: '2000', toPincode: '2005', startTime: startIso, customerId: 'Cust1' });
    expect(res.status).toBe(201);
    expect(res.body.vehicleId).toBe(v._id.toString());

    // Try to create overlapping booking
    const res2 = await request(app).post('/api/bookings').send({ vehicleId: v._id.toString(), fromPincode: '2001', toPincode: '2006', startTime: '2025-02-01T10:00:00Z', customerId: 'Cust2' });
    // estimated duration for first booking = abs(2005-2000)%24 = 5h -> booking from 08:00 to 13:00
    // second booking at 10:00 overlaps
    expect(res2.status).toBe(409);
});
