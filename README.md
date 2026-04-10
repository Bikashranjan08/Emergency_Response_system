<<<<<<< HEAD
# Emergency_Response_system
=======
# 🚨 Emergency Response System (ERS)

A production-ready, real-time Emergency Response System with three distinct portals: **Citizen**, **Admin (Dispatcher)**, and **Service Provider (Responder)**.

Built on a **100% zero-cost, open-source** tech stack.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React (Vite), Tailwind CSS, Lucide-React |
| Mapping | Leaflet.js + OpenStreetMap |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Real-Time | Socket.io |
| Geocoding | LocationIQ (Free Tier) |
| Auth | JWT + Bcrypt |

## Project Structure

```
Emergency_response/
├── server/            # Express API + Socket.io
│   ├── models/        # Mongoose schemas (User, Provider, Incident)
│   ├── controllers/   # Route handlers
│   ├── routes/        # Express routes
│   ├── middleware/     # Auth + Error handling
│   ├── socket/        # Socket.io event handlers
│   ├── utils/         # Haversine distance calculator
│   └── server.js      # Entry point
├── client/            # React (Vite) frontend
│   └── src/
│       ├── context/   # AuthContext, SocketContext
│       ├── components/ # MapComponent, Navbar, ProtectedRoute
│       ├── pages/     # Login, Register, Citizen, Admin, Provider
│       └── services/  # Axios API client
└── README.md
```

## Prerequisites

- **Node.js** v18+
- **MongoDB** running locally (`mongod`) or a cloud URI (MongoDB Atlas)
- (Optional) **LocationIQ API key** for reverse geocoding

## Installation & Setup

### 1. Clone & Install

```bash
# Server
cd server
cp .env.example .env   # Edit with your MongoDB URI / JWT secret
npm install

# Client
cd ../client
npm install
```

### 2. Configure Environment

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ers
JWT_SECRET=your_super_secret_key
LOCATIONIQ_API_KEY=your_key_here
CLIENT_URL=http://localhost:5173
```

### 3. Run

```bash
# Terminal 1 — Server
cd server
npm run dev

# Terminal 2 — Client
cd client
npm run dev
```

- **Client**: http://localhost:5173
- **Server**: http://localhost:5000

## Features

### 🧑 Citizen Portal
- SOS buttons: Police 🚔, Ambulance 🚑, Fire 🚒
- GPS-based location capture
- Real-time live tracking of dispatched responder
- Dynamic ETA display

### 📡 Admin Control Center
- Incident triage table (Verify / Reject / Dispatch)
- Smart dispatch: 3 nearest providers (Haversine formula)
- Global map showing all online providers
- Real-time incident & provider updates

### 🚑 Service Provider App
- Online/Offline duty toggle
- Active mission view with citizen details
- Status workflow: Accept → En-Route → Arrived → Completed
- Location telemetry stream (every 5 seconds)

## API Endpoints

| Method | Route | Description | Auth |
|--------|-------|-------------|------|
| POST | `/api/auth/register` | Register user | - |
| POST | `/api/auth/login` | Login | - |
| GET | `/api/auth/me` | Get current user | JWT |
| POST | `/api/incidents` | Create SOS | User |
| GET | `/api/incidents` | List incidents | JWT |
| PATCH | `/api/incidents/:id/verify` | Verify incident | Admin |
| PATCH | `/api/incidents/:id/reject` | Reject incident | Admin |
| PATCH | `/api/incidents/:id/assign` | Assign provider | Admin |
| PATCH | `/api/incidents/:id/status` | Update status | Provider |
| GET | `/api/incidents/:id/nearby-providers` | Nearest providers | Admin |
| GET | `/api/providers` | List providers | Admin |
| GET | `/api/providers/me` | My profile | Provider |
| PATCH | `/api/providers/status` | Toggle status | Provider |
| PATCH | `/api/providers/location` | Update location | Provider |

## License

MIT
>>>>>>> 31d2aaf (Initial commit)
