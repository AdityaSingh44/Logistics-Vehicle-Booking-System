const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const vehiclesRouter = require('./routes/vehicles');
const bookingsRouter = require('./routes/bookings');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/vehicles', vehiclesRouter);
app.use('/api/bookings', bookingsRouter);

const PORT = process.env.PORT || 4000;

async function start() {
    // default to the provided Atlas URI if MONGO_URI not set locally
    const atlasDefault = 'mongodb+srv://root:root@completecoding.qy8jdg8.mongodb.net/knovator?retryWrites=true&w=majority&appName=CompleteCoding';
    let mongoUri = process.env.MONGO_URI || atlasDefault || 'mongodb://127.0.0.1:27017/fleetlink';
    let memoryServer;

    async function connect(uri) {
        return mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    }

    try {
        console.log('Attempting to connect to MongoDB at', mongoUri);
        await connect(mongoUri);
        console.log('Connected to MongoDB at', mongoUri);
    } catch (err) {
        console.error('Initial MongoDB connection failed:', err.message || err);
        // If running in development and mongodb-memory-server is available, fall back to it
        if (process.env.NODE_ENV !== 'production') {
            try {
                console.log('Falling back to in-memory MongoDB (development only)...');
                // Lazy-require to avoid loading in production
                const { MongoMemoryServer } = require('mongodb-memory-server');
                memoryServer = await MongoMemoryServer.create();
                mongoUri = memoryServer.getUri();
                await connect(mongoUri);
                console.log('Connected to in-memory MongoDB');
            } catch (memErr) {
                console.error('Failed to start in-memory MongoDB:', memErr);
                throw memErr;
            }
        } else {
            throw err;
        }
    }

    const server = app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

    // Graceful shutdown
    async function shutdown(options = { restart: false }) {
        try {
            console.log('Shutting down server... restart=', options.restart);
            await mongoose.disconnect();
            if (memoryServer) {
                try { await memoryServer.stop(); } catch (e) { console.warn('Error stopping memory server', e); }
            }
            server.close(() => {
                console.log('Server closed');
                if (!options.restart) process.exit(0);
            });
        } catch (e) {
            console.error('Error during shutdown', e);
            if (!options.restart) process.exit(1);
        }
    }

    // nodemon uses SIGUSR2 to restart the process. Handle it gracefully.
    process.once('SIGUSR2', async () => {
        await shutdown({ restart: true });
        process.kill(process.pid, 'SIGUSR2');
    });

    process.on('SIGINT', async () => await shutdown({ restart: false }));
    process.on('SIGTERM', async () => await shutdown({ restart: false }));

    process.on('uncaughtException', (err) => {
        console.error('Uncaught exception:', err);
    });
    process.on('unhandledRejection', (reason) => {
        console.error('Unhandled Rejection at:', reason);
    });
}

if (require.main === module) {
    start().catch((err) => {
        console.error('Failed to start', err);
        process.exit(1);
    });
}

module.exports = app;
