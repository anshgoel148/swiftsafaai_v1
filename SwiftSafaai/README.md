# SwiftSafaai - Lightning-Fast Cleaning Services

A rapid cleaning service platform featuring customer booking, worker management, and dispatcher controls with an offline-first architecture.

## Features

### Customer Portal
- **Quick Booking**: Book cleaning services in seconds with a simple form
- **Service Types**: 
  - Sweep + Mop (1BHK) - ₹149
  - Utensils Quick Clean - ₹99
  - Bathroom Quick Clean - ₹149
  - Kitchen Wipe + Platform - ₹179
- **OTP Verification**: Secure booking confirmation (Demo OTP: `2025`)
- **Live Tracking**: Real-time status updates with beautiful timeline
- **Recent Requests**: View your last 6 bookings

### Worker Interface
- **Online/Offline Toggle**: Control your availability
- **Nearby Requests**: See available jobs in your locality
- **Active Jobs**: Manage ongoing service requests
- **Status Progression**: Easy one-tap job updates

### Dispatcher Dashboard
- **Job Management**: View and filter all service requests
- **Smart Filters**: Search by ID, name, phone, locality, or status
- **Manual Assignment**: Assign specific workers to jobs
- **Auto-Assignment**: Intelligent matching based on locality
- **Demo Jobs**: Quick testing with one-click demo data

### Tests Panel
- **API Health Checks**: Verify backend connectivity
- **CRUD Testing**: Test worker and job creation
- **Live Logs**: Real-time test results with timestamps

## Design

SwiftSafaai features a modern charcoal and lime aesthetic with glassmorphic effects:
- **Dark charcoal background** for reduced eye strain
- **Vibrant lime accents** for energy and immediacy
- **Glassmorphic cards** with subtle transparency and backdrop blur
- **Smooth transitions** and hover effects
- **Responsive design** that works on all devices

## Offline-First Architecture

The application automatically detects API availability and gracefully falls back to a fully functional offline mock mode:

1. **Health Check**: Pings `/healthz` endpoint on load
2. **Automatic Fallback**: Switches to mock provider if backend unavailable
3. **Mock Provider Features**:
   - 3 seeded workers across all localities
   - In-memory job storage
   - Simulated auto-assignment
   - Realistic status progression
4. **Status Badge**: Shows connection status in header

## API Base Configuration

Configure the backend URL using any of these methods (in order of precedence):

### 1. URL Parameter (Highest Priority)
```
https://your-frontend.repl.co/?api=https://your-backend.repl.co
```

### 2. Window Variable
Add to `client/index.html` before the app loads:
```html
<script>
  window.__API_BASE = 'https://your-backend.repl.co';
</script>
```

### 3. Environment Variable
Create `.env` file:
```
VITE_API_BASE=https://your-backend.repl.co
```

### 4. Default Behavior
If none of the above are set, the app uses `window.location.origin` (same domain/port as frontend).

## Running the Application

### Development
```bash
npm run dev
```
The application runs on port 5000 with both frontend and backend served together.

### Monorepo Setup
This is a fullstack monorepo where:
- Frontend: React + Vite + TailwindCSS
- Backend: Express API with in-memory storage
- Both served on the same port via Express static middleware

### Separate Deployment
If deploying frontend and backend separately:

1. **Backend Deployment**: 
   - Deploy the Express server
   - Note the deployed URL

2. **Frontend Deployment**:
   - Set `VITE_API_BASE` to your backend URL, OR
   - Add `window.__API_BASE` script to `index.html`, OR
   - Use the `?api=` URL parameter when accessing the app

## Technical Details

### Job Statuses
Server uses UPPERCASE, UI displays lowercase:
- NEW → ASSIGNED → ENROUTE → ARRIVED → IN_PROGRESS → COMPLETED

### Localities
- Rajouri Garden
- Tagore Garden
- Subhash Nagar

### Demo OTP
For testing: `2025`

### Initial Workers
The system seeds 3 workers on startup:
- Rajesh Kumar (Rajouri Garden)
- Amit Singh (Tagore Garden)
- Vijay Sharma (Subhash Nagar)

## API Endpoints

- `GET /healthz` - Health check
- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create new job
- `PATCH /api/jobs/:id` - Update job status/worker
- `GET /api/workers` - List all workers
- `POST /api/workers` - Create new worker
- `PATCH /api/workers/:id` - Update worker (e.g., online status)
- `POST /api/validate-otp` - Validate customer OTP
- `POST /api/auto-assign/:jobId` - Auto-assign job to worker

## Tech Stack

- **Frontend**: React, TypeScript, TailwindCSS, Wouter, TanStack Query
- **Backend**: Express, TypeScript, Zod validation
- **Storage**: In-memory (MemStorage class)
- **Styling**: Custom glassmorphic design system
- **Icons**: Lucide React

## Browser Support

Modern browsers with ES6+ support. Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
