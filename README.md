# 🏥 Doctor Appointment Booking System

A full-stack **Doctor Appointment Booking System** built with the **MERN Stack**, enabling patients to book appointments, doctors to manage schedules, and administrators to manage the entire platform through secure role-based access.

---

## ✨ Features

### 👤 Patient
- Register and login securely
- Browse doctors
- View available time slots
- Book appointments
- Cancel appointments
- Manage profile

### 👨‍⚕️ Doctor
- Secure authentication
- Manage profile
- Create and manage availability
- View upcoming appointments
- Update appointment status

### 👨‍💼 Admin
- Secure admin login
- Manage doctors
- Manage patients
- Manage appointments
- Monitor platform activities

### 🔒 Security
- JWT Authentication
- Role-Based Authorization
- Zod Request Validation
- Secure Password Hashing
- Cloudinary Image Uploads

---

# 🛠 Tech Stack

| Category | Technologies |
|-----------|--------------|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Axios |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT |
| Validation | Zod |
| Image Storage | Multer, Cloudinary |

---

# 📁 Project Structure

```text
doctor-appointment-booking/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       ├── validations/
│       └── server.js
│
└── frontend/
    └── src/
        ├── api/
        ├── assets/
        ├── components/
        ├── pages/
        ├── routes/
        └── App.jsx
```

---

# 🚀 Getting Started

## Prerequisites

- Node.js (v18 or later)
- MongoDB (Local or Atlas)
- Cloudinary Account

---

## Installation

### Clone Repository

```bash
git clone <repository-url>
cd doctor-appointment-booking
```

### Backend

```bash
cd backend
npm install
cp .env.example .env
```

Configure the `.env` file:

```env
DB_URL=

ACCESSTOKEN_SECRETE=

CLOUDINARY_CLOUD_NAME=

CLOUDINARY_API_KEY=

CLOUDINARY_API_SECRETE=
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Configure the `.env` file (optional):

```env
VITE_BACKEND_PORT=3000
```

---

# ▶ Running the Project

### Backend

```bash
cd backend
npm run dev
```

Server:

```
http://localhost:3000
```

### Frontend

```bash
cd frontend
npm run dev
```

Application:

```
http://localhost:5173
```

> The frontend automatically proxies `/api` requests to the backend during local development.

---

# 📡 API Modules

```
/api/v1/auth
/api/v1/user
/api/v1/doctor
/api/v1/schedule
/api/v1/appointment
/api/v1/available-slots
/api/v1/admin
```

---

# 👨‍💻 Author

**Kailash Sonar**

Backend Developer | MERN Stack Developer