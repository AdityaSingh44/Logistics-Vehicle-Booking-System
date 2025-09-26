FleetLink Backend

Instructions to run the backend locally and run tests.

1. Install dependencies

```
npm install
```

2. Run tests

```
npm test
```

3. Start server (ensure MongoDB is running locally or set MONGO_URI)

```
npm start
```

Environment:

Note: Ride duration calculation uses a simplified placeholder: `abs(parseInt(to) - parseInt(from)) % 24` hours.

Docker:
- Build and start services (MongoDB + Backend + Frontend):

```
docker-compose up --build
```

This will expose backend on `http://localhost:4000` and frontend on `http://localhost:3000`.