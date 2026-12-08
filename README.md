<!-- @format -->

# Hotel Management System

A full-stack hotel booking web app where guests can browse rooms, book a stay and get a booking code, and the admin can manage rooms and all bookings.

## Live Demo

- Frontend: https://hotel-management-system-1pytb5lu2-prem-biradar.vercel.app
- Backend API: https://hotel-management-system-g7jx.onrender.com

The backend is on Render's free plan, so the first request after a break can take 30 to 60 seconds.

## Features

- Register and login, with a welcome page after login
- Browse rooms with filters (room type, maximum price, favorites only)
- Book a room, see the booked dates and the full price, and get a booking code
- My Bookings page for each user
- Admin only: add, edit and delete rooms, and view all bookings
- Favorites, dark and light theme, and a responsive design

## Tech Stack

- Frontend: React (Vite), React Router
- Backend: Node.js, Express
- Database: MongoDB Atlas
- Deployment: Vercel (frontend), Render (backend)

## Run Locally

1. Clone the repo
   ```
   git clone https://github.com/prembiradartech/Hotel-Management-System.git
   cd Hotel-Management-System
   ```
2. Backend (in the project root)
   ```
   npm install
   node server.js
   ```
   Create a `.env` file in the root with your MongoDB connection string and other settings. Do not commit this file.
3. Frontend
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Create `frontend/.env` with `VITE_API_URL=http://localhost:5000`.
4. Open http://localhost:5173

## Project Structure

```
hotel-management/
├── frontend/      React app (pages, components, styles)
├── middleware/    Auth and admin checks
├── models/        User, Room and Booking schemas
├── routes/        Auth, room and booking APIs
├── seedRooms.js   Script to add sample rooms
└── server.js      Express server
```

## Author

Prem
