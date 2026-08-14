# HabitFlow - Full-Stack Habit Tracker

A modern, clean full-stack habit tracking web application built with a **Django REST Framework** backend and a **React (Vite)** frontend styled using custom Vanilla CSS.

---

## 🛠️ Tech Stack

- **Backend**: Django, Django REST Framework, Django CORS Headers, SimpleJWT
- **Frontend**: React (Vite), Vanilla CSS, Axios, Lucide Icons
- **Database**: SQLite3
- **Authentication**: JWT Token Authentication (`Bearer <token>`)

---

## 📋 Features

- **User Authentication**: Register, Login, and Logout with JWT token storage.
- **Privacy & Security**: Users can only access and modify their own habits and completion logs.
- **Dynamic Weekly Table**: View habits in a Monday–Sunday grid for any selected week.
- **Optimistic Interactive Toggle**: Click daily checkmarks for instant UI updates with smooth pop animations.
- **Live Statistics**: Real-time Weekly Progress %, Completed Today count, and Current Streak calculation.
- **Week Navigation**: Jump between weeks using `< Previous Week`, `Next Week >`, or return directly to `Today`.
- **Habit Management**: Add new habits dynamically and delete existing habits with confirmation.
- **Responsive Layout**: Designed with custom CSS Grid/Flexbox and horizontal scroll support for mobile viewports.

---

## 🚀 Setup & Execution Instructions

### 1. Backend (Django REST Framework)

Navigate to the `BackEnd` directory:
```bash
cd BackEnd
```

Install requirements:
```bash
py -m pip install -r requirements.txt
```

Apply database migrations:
```bash
py manage.py migrate
```

Run Django automated unit tests:
```bash
py manage.py test habits
```

Start the Django API server:
```bash
py manage.py runserver 8000
```
Backend server will run at: `http://localhost:8000/`

---

### 2. Frontend (React + Vite)

Navigate to the `FrontEnd` directory:
```bash
cd FrontEnd
```

Install Node dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
Frontend application will be accessible at: `http://localhost:5173/`

---

## 📡 API Endpoints & Specification

| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register/` | Register new user & return tokens | No |
| `POST` | `/api/auth/login/` | Login user & return tokens | No |
| `GET` | `/api/auth/me/` | Fetch authenticated user details | Yes |
| `GET` | `/api/habits/` | List all habits of current user | Yes |
| `POST` | `/api/habits/` | Create a new habit | Yes |
| `DELETE` | `/api/habits/<id>/` | Delete a habit owned by current user | Yes |
| `GET` | `/api/habits/week/?start=YYYY-MM-DD` | Get habits & 7-day completion logs for week | Yes |
| `POST` | `/api/habits/<id>/toggle/` | Toggle habit completion log for specific date | Yes |

### Example Request Body for `POST /api/habits/`:
```json
{
  "name": "Drink 8 glasses of water"
}
```

### Example Request Body for `POST /api/habits/<id>/toggle/`:
```json
{
  "date": "2026-08-14"
}
```

### Example Response for `GET /api/habits/week/?start=2026-08-10`:
```json
[
  {
    "id": 1,
    "name": "Drink Water",
    "logs": {
      "2026-08-10": true,
      "2026-08-11": true,
      "2026-08-12": false,
      "2026-08-13": true,
      "2026-08-14": true,
      "2026-08-15": false,
      "2026-08-16": false
    }
  }
]
```
