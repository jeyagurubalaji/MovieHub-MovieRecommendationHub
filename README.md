# 🎬 MovieTime — AI Movie Recommendation Hub

MovieTime is a full-stack AI-powered movie discovery platform for exploring movies and TV series, getting personalized recommendations, and interacting with an AI movie assistant.

## 🚀 Features

* 🎥 Movie & TV Series Discovery
* 🤖 AI-Powered Recommendations
* 💬 AI Movie Assistant
* 📊 AI Movie Rating Prediction & Score Breakdown
* 🎭 Mood-Based Recommendations
* 🔍 Search & Movie Details
* ❤️ Favorites & Watchlist
* ⭐ Ratings & Reviews
* 🔐 JWT Authentication
* 🌐 Multi-Language Support
* 📱 Responsive UI

## 🛠️ Tech Stack

**Frontend:** React, Vite, Axios, React Router

**Backend:** Node.js, Express.js, Mongoose, MongoDB Atlas, JWT, Google OAuth

**AI Service:** Python, FastAPI, Groq AI, TMDB API

## 🏗️ Architecture

```text
MovieTime
│
├── Frontend    → React + Vite
│
├── Backend     → Node.js + Express + MongoDB
│
└── AI-Service   → FastAPI + Groq + TMDB
```

## ⚙️ Run Locally

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

### Backend

```bash
cd Backend
npm install
npm run dev
```

### AI Service

```bash
cd AI-Service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## 🔑 Environment Variables

```env
MONGODB_URI=my_mongodb_url
JWT_SECRET=my_jwt_secret
GOOGLE_CLIENT_ID=my_google_client_id
FRONTEND_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173
TMDB_API_KEY=my_tmdb_api_key
GROQ_API_KEY=my_groq_api_key
```

## 📌 Project Architecture

```text
React Frontend
      │
      ├── Express.js Backend ── MongoDB
      │
      └── FastAPI AI Service ── Groq + TMDB
```

**MovieTime** combines full-stack development with AI-powered movie recommendations to provide a modern movie discovery experience.
