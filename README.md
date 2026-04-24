# 🛡️ RESQNET — AI-Powered Emergency Intelligence Network

## Real-Time Disaster Response · AI Decision Support · Smart Command Center

![ResQNet Banner](https://img.shields.io/badge/Status-Live-success?style=for-the-badge&logo=statuspage)
![Next.js](https://img.shields.io/badge/Next.js_14-black?style=for-the-badge&logo=next.js)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-8E75C2?style=for-the-badge&logo=google-gemini&logoColor=white)

---

## 🌍 Overview

**ResQNet** is an advanced AI-powered disaster management and emergency response platform designed to provide fast, intelligent, and coordinated responses during critical situations such as fires, floods, and accidents.

It functions as a central command center where:

- 🚨 **Citizens** can trigger instant SOS alerts with live GPS tracking.
- 📊 **Authorities** monitor incidents via a real-time tactical dashboard.
- 🤖 **AI** analyzes data to provide life-saving instructions and risk assessments.

---

## 🎯 Problem Statement

Traditional emergency systems are often:

- ❌ **Slow in response** due to manual coordination.
- ❌ **Fragmented**, lacking a unified real-time view.
- ❌ **Information-poor**, failing to provide immediate guidance to victims.

> [!IMPORTANT]
> This leads to delayed action and increased risk to human life. **ResQNet solves this by digitizing and automating the entire emergency lifecycle.**

---

## 💡 Our Solution

ResQNet provides a complete AI-driven emergency ecosystem that:

1. **Tracks Incidents:** Real-time geospatial monitoring of all active emergencies.
2. **AI Analysis:** Uses Google Gemini to analyze incident severity and suggest actions.
3. **Centralized Hub:** Connects citizens, responders, and commanders in one interface.
4. **Offline Resilience:** Works even with shaky connectivity using persistent caching.

---

## 🔥 Key Features

| Feature | 📝 Description | 🎯 Impact |
| :--- | :--- | :--- |
| **Authentication** | Secure login/signup via Firebase (Email + Google OAuth) | Verified & Secure Access |
| **Live Dashboard** | Real-time alerts, dynamic charts, and incident ticker | Instant Situational Awareness |
| **SOS Reporting** | One-click emergency alert with geocoding & siren | Ultra-fast Help Requests |
| **Tactical Map** | High-performance vector map with incident markers | Precision Location Intelligence |
| **AI Assistant** | Gemini-powered chatbot for first-aid & survival | Smart On-site Guidance |
| **Command Center** | Tactical UI with radar & drone feed simulation | Advanced Field Coordination |
| **Timeline & Reports** | Full incident history with PDF export capability | Professional Documentation |
| **Real-time Sync** | Zero-delay updates across all modules | 100% Data Integrity |

---

## 🧪 AI Capabilities

- 🧠 **Real-time Risk Analysis:** AI calculates threat levels for every incident.
- ⚠️ **Severity Detection:** Automated classification of emergency types.
- 📢 **Action Recommendations:** Step-by-step guidance for responders.
- 💬 **Conversational Assistant:** 24/7 AI support for citizens in distress.

---

## 🎨 UI/UX Design

- 🌑 **Dark Tactical Theme:** Military-grade aesthetics for high focus.
- ✨ **Glassmorphism:** Modern, premium interface with blurred layers.
- 🎨 **Neon Color Scheme:** High-contrast Cyan, Red, and Amber accents.
- ⚡ **Fluid Animations:** Powered by Framer Motion for a "living" interface.

---

## 💻 Tech Stack

### 🖥️ Frontend

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Charts:** Recharts
- **Icons:** Lucide React

### ⚙️ Backend & Infrastructure

- **API:** Next.js API Routes (Serverless)
- **Database:** Firebase Firestore (Real-time NoSQL)
- **Auth:** Firebase Authentication
- **AI Engine:** Google Generative AI (Gemini 2.0 Flash)
- **Caching:** Persistent Local Cache (Offline Support)

---

## 🚀 Local Development Setup

### 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/resqnet.git
cd resqnet
```

### 2️⃣ Install Dependencies

```bash
npm install
```

### 3️⃣ Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_id
GEMINI_API_KEY=your_gemini_key
```

### 4️⃣ Run Project

```bash
npm run dev
```

👉 Open: [http://localhost:3000](http://localhost:3000)

---
