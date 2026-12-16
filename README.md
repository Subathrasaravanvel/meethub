# FSD-19: Meeting Scheduling Management System

MERN stack application for scheduling meetings and assigning participants with server-side overlap conflict detection and role-based access control.

## Run Locally (PowerShell)
1. Backend:
   cd meeting-scheduler\backend
   npm install
   # Edit .env with your MONGODB_URI and JWT_SECRET
   npm run dev

2. Frontend (in a second PowerShell window):
   cd meeting-scheduler\frontend
   npm install
   npm run dev
