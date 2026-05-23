# Meetify 🎥✨

Meetify is a premium, real-time video conferencing and collaboration platform designed with a high-fidelity dark slate and neon-accented glassmorphic aesthetic. It provides secure, low-latency communication equipped with screen sharing, interactive multi-format room chat, recording, host role management, and simple direct sharing integrations.

---

## 🌟 Key Features

*   **Premium Video & Audio**: High-performance real-time streaming powered by WebRTC (Simple-Peer) and WebSockets (Socket.IO).
*   **Locked & Password Protected Rooms**: High-security rooms. Hosts can toggle meeting locks, enable waiting rooms, or require passwords to enter.
*   **Multi-Format Interactive Chat**: Real-time room chat supporting text messages, image uploads, and document/file attachments (with secure cloud storage via Cloudinary).
*   **One-Click Invite & Sharing**: Elegant sharing dropdown in active meetings to instantly copy invitation links or send pre-filled templates via:
    *   💬 **WhatsApp Web/App**
    *   ✉️ **Email (mailto handler)**
    *   📱 **SMS**
*   **Direct Join Link Autofill**: Clicking a shared invitation link (`/meetings/join?code=...`) automatically reads the meeting code and fills the input for a single-click transition.
*   **Host Control Panel**: Proactively manage participants with co-host promotions, participant demotions, waiting room approvals, and instant room locks.
*   **Neon Dark Theme**: Built entirely with a sleek custom slate dark-mode palette, premium Outfit/Inter typography, harmonious gradients, and rich interactive glassmorphism components.

---

## 🛠️ Technology Stack

### **Frontend (Vite client)**
*   **Framework**: React (ES Modules / JS / JSX)
*   **State Management**: Zustand
*   **Data Fetching/Mutations**: React Query (TanStack Query)
*   **Styling & UI**: TailwindCSS, Headless UI, Lucide Icons, Framer Motion
*   **Forms**: React Hook Form (with Joi/Regex validation)

### **Backend (Express server)**
*   **Runtime**: Node.js
*   **Database**: MongoDB (Mongoose ODM)
*   **Real-time Protocol**: Socket.IO
*   **Authentication**: JSON Web Token (JWT) & Passport.js (supporting standard local login and Google OAuth 2.0)
*   **File Storage**: Multer + Cloudinary SDK

---

## 📁 Repository Structure

```text
Meetify/
├── backend/                  # Node.js + Express + MongoDB Server
│   ├── src/
│   │   ├── config/           # Database, Passport, & Cloudinary configurations
│   │   ├── controllers/      # Route controllers (Auth, Meetings, Messages, etc.)
│   │   ├── middlewares/      # Security rate-limiters, auth, & multer storage
│   │   ├── models/           # Mongoose schemas (User, Meeting, Message, Recording)
│   │   ├── route/            # Express endpoint mappings
│   │   ├── socket/           # Real-time WebSocket room events handling
│   │   └── utils/            # Node-cron reminders & helpers
│   ├── index.js              # Application entry point
│   ├── .env                  # Backend environment secrets (Git ignored)
│   └── package.json
│
├── frontend/                 # Vite + React Client
│   ├── src/
│   │   ├── components/       # Layouts, alerts, and shared UI components
│   │   ├── pages/            # View pages (Dashboard, Join, Meetings, Room, etc.)
│   │   ├── services/         # Axios API connection endpoints and socket client
│   │   ├── store/            # Zustand global stores (auth, meetings)
│   │   └── utils/            # Helper utilities
│   ├── .env                  # Frontend Vite environment variables (Git ignored)
│   └── package.json
│
└── .gitignore                # Root-level Git ignores protecting the repository
```

---

## 🚀 Getting Started

### **1. Environment Configuration**
Meetify uses main `.env` files for both modules. Ensure they are configured in their respective directories (these files are automatically ignored by Git and will not leak to GitHub):

#### **Backend (`backend/.env`)**
Create `backend/.env` and add:
```env
PORT=4000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=3d
JWT_REFRESH_SECRET=your_jwt_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d

# Email Transporter Configuration (SMTP)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_FROM=your_email@gmail.com

# Google OAuth API Keys
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback

# Client Domain Redirect
CLIENT_URL=http://localhost:3000

# Cloudinary Storage Configurations
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

#### **Frontend (`frontend/.env`)**
Create `frontend/.env` and add:
```env
VITE_API_URL=http://localhost:4000
VITE_CLIENT_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_APP_NAME=Meetify
VITE_APP_VERSION=1.0.0
VITE_ENABLE_RECORDING=true
VITE_ENABLE_CHAT=true
VITE_ENABLE_SCREEN_SHARE=true
```

---

### **2. Setup and Installation**

#### **Step A: Start the Backend Server**
1. Open a terminal in the `backend` folder:
    ```bash
    cd backend
    ```
2. Install all core packages:
    ```bash
    npm install
    ```
3. Run the development server (runs with nodemon):
    ```bash
    npm run dev
    ```
    *The server will initialize on [http://localhost:4000](http://localhost:4000).*

#### **Step B: Start the Frontend Client**
1. Open a new terminal in the `frontend` folder:
    ```bash
    cd frontend
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Run the Vite local development server:
    ```bash
    npm run dev
    ```
    *Vite will host the web interface on [http://localhost:3000](http://localhost:3000).*

---

## 🔒 Security & Gitignore Guidelines

All sensitive credential variables and database URIs reside strictly in your local `.env` files. The repository has multi-level `.gitignore` rules active:
*   **Root `.gitignore`**: Protects the repo from node modules, general build files, `.env` configurations, macOS `.DS_Store`, and system caches.
*   **Backend `.gitignore`**: Specifically ignores `backend/.env` files and local temporary media attachments (`backend/uploads/`).
*   **Frontend `.gitignore`**: Specifically ignores `frontend/.env` files and any machine-specific `.local` settings.
