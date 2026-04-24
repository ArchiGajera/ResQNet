# 🚀 ResQNet — Complete Setup Guide

## ✅ Prerequisites
- Node.js 18+ (`node --version`)
- npm 9+ (`npm --version`)
- Git

---

## 🏃 Localhost in 3 Steps

### Step 1 — Install
```bash
cd resqnet-next
npm install
```

### Step 2 — Environment (already configured)
Your `.env.local` is pre-populated with real API keys:
- ✅ Firebase project: `resqnet-bcc0c`
- ✅ Gemini AI key configured
- ✅ Google Maps key ready

### Step 3 — Run
```bash
npm run dev
```
Open → **http://localhost:3000**

---

## 📄 Pages & Routes

| URL | Page |
|-----|------|
| `/` | Landing page |
| `/auth/login` | Login |
| `/auth/signup` | Sign up |
| `/dashboard` | Main dashboard |
| `/ai-chat` | AI Emergency Assistant |
| `/map` | Tactical Map |
| `/sos` | SOS Emergency Button |
| `/prediction` | Disaster Predictions |
| `/volunteers` | Volunteer Management |
| `/command-center` | Tactical Command Center |

---

## 🔥 Firebase Setup (Already Configured)

Your Firebase project `resqnet-bcc0c` is connected. Just enable these in the console:

### 1. Enable Authentication
1. Firebase Console → **Authentication** → **Sign-in method**
2. Enable: **Email/Password** ✅
3. Enable: **Google** ✅

### 2. Create Firestore Database
1. Firebase Console → **Firestore Database** → **Create database**
2. Select: **Start in production mode**
3. Region: **asia-south1** (Mumbai, closest to India)

### 3. Paste Security Rules
Firestore Console → Rules → Replace with:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /{collection}/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

---

## 🤖 AI Features

The Gemini API key is configured. These features are **live**:

| Feature | API |
|---------|-----|
| AI Chat assistant | `POST /api/chat` |
| Emergency analyzer | `POST /api/analyze` |
| Disaster predictor | `POST /api/predict` |

Test the chat at `/ai-chat` — it uses real Gemini 1.5 Flash.

---

## 🗺️ Map (Leaflet — No API Key Needed)

The map uses **CartoDB Dark Matter** tiles via OpenStreetMap — completely free, no API key required.

If you want to switch to Google Maps:
1. Get a Maps API key from Google Cloud Console
2. Enable: Maps JavaScript API, Places API
3. Add to `.env.local`: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key`

---

## ☁️ Deploy to Vercel

### Option A — GitHub + Vercel (Recommended)
```bash
# Push to GitHub
git init
git add .
git commit -m "ResQNet MVP"
git remote add origin https://github.com/YOUR_USERNAME/resqnet
git push -u origin main
```
Then: vercel.com/new → Import repository → Deploy

### Option B — Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

### Add Environment Variables in Vercel
Project Settings → Environment Variables → Add all from `.env.local`

---

## 🐛 Common Issues

### Map not loading
- Make sure `npm install` completed successfully
- Leaflet requires client-side rendering — handled via dynamic import ✅

### Firebase auth error
- Enable Email/Password in Firebase Console
- Check domain is in Firebase Auth → Authorized domains (add `localhost`)

### Gemini API error
- The API key is set — if you hit quota, wait 1 minute and retry
- Free tier: 15 requests/minute on gemini-1.5-flash

### `framer-motion` hydration warning
- Normal in dev mode with `reactStrictMode: true` — won't appear in production

---

## 📁 Key Files Reference

```
.env.local              ← Your API keys (never commit this)
app/layout.tsx          ← Root layout, fonts, providers
styles/globals.css      ← Full design system
tailwind.config.ts      ← Design tokens
data/mockData.ts        ← All seed data
firebase/config.ts      ← Firebase client init
lib/utils.ts            ← Helpers & formatters
lib/constants.ts        ← App-wide constants
```

---

## 🏆 Hackathon Checklist

- [x] AI integration (Gemini 1.5 Flash — real API)
- [x] Real-time features (live clock, ticker, auto-refresh)
- [x] Firebase Auth + Firestore
- [x] Interactive Leaflet map with emergency zones
- [x] SOS emergency system with GPS
- [x] Disaster prediction with risk charts
- [x] Volunteer management & dispatch
- [x] Tactical Command Center (radar + drone feed)
- [x] Glassmorphism UI with Framer Motion
- [x] Custom cursor, particle background
- [x] Mobile responsive
- [x] TypeScript throughout
- [x] Vercel deploy ready

---

*ResQNet — Built to save lives. 🚨*
