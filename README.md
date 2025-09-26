# Real-Time Cryptocurrency Price Monitoring and Alerting System

This project implements a real-time cryptocurrency price monitoring and alerting system with caching optimizations.

---

## 🚀 Features
- **Real-Time Monitoring**: Fetch live cryptocurrency prices and continuously update them in real-time.
- **Alerting System**: Users can set price-based alerts (greater than/less than a threshold). Real-time alerts are pushed when conditions are met.
- **Caching**: Prices are cached in Redis for efficiency, reducing API calls and handling rate limits.
- **Authentication**: Users must log in before creating alerts or subscribing to updates.
- **Frontend Showcase**: Minimal dashboard to log in, subscribe to symbols, view live prices, and receive alerts.

---

## ⚙️ Tech Stack
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL
- **Cache**: Redis
- **Auth**: JWT
- **Realtime**: Socket.IO
- **Frontend**: HTML, TypeScript, Vite (for serving assets)

---

## 📂 Project Structure
```
.
├── backend/
│   ├── src/
│   │   ├── config/        # DB & Redis config
│   │   ├── controllers/   # Controllers (auth, alerts, prices)
│   │   ├── middleware/    # Auth middleware
│   │   ├── routes/        
│   │   ├── services/      # Polling, caching, sockets
│   │   ├── models/        # SQL schema
│   │   ├── types/         # TypeScript type definitions
|   |   └── scripts/       # To initialy seed users
│   ├── package.json
│   └── tsconfig.json
│
├── client/
│   ├── index.html         # Dashboard UI
│   ├── src/               # Client side TS scripts
|   ├── styles.css        
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## 🔑 Environment Variables
A `.env.example` file is included in the repository.  
You can copy it to `.env` and update the values as per your local setup.

---

## 🛠️ Local Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

---

## 📧 Alerts
- Users log in with seeded credentials (in PostgreSQL).
- Alerts are tied to user IDs via JWT middleware.
- When price conditions are met, alerts are emitted via WebSocket in real-time.
- Alerts are stored in the database and checked continuously during price polling.

---

## 📹 Demo Video (included in submission) showcases:
- User login and subscription
- Live price updates
- Alert creation and triggering

---

## 🧪 Testing Instructions
- Login → Subscribe to coins → Create alerts → Watch real-time alerts via frontend.

---

⚠️ **Note**: In this project, PostgreSQL and Redis were hosted on Railway for convenience,  
but you can also run them locally using Docker or native installs.

---

## 🧑‍💻 Author
Built by **Kriti Shrivastav** as part of an internship assignment for **Banao Technologies**.