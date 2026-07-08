# 🏏 Bilgi City Cricket League (BCL)

[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)

A premium, modern web application designed for tournament registration and management for the **Bilgi City Cricket League**. It provides an intuitive, responsive interface for players to register, upload photos and receipts, and check active player rosters, alongside a secure administrative backend.

🔗 **Live Demo:** [https://bilgi-city-cricket-leagu-998f0.web.app](https://bilgi-city-cricket-leagu-998f0.web.app)

---

## ✨ Features

- **⚡ Modern & Responsive UI:** Seamless registration experience across mobile, tablet, and desktop devices.
- **📝 Secure Registration Flow:** Double-submission prevention, transaction-safe atomic ID generation (`BCL-2026-XXXX`).
- **📸 Direct Media Uploads:** Integrated with **Cloudinary** for lightning-fast unsigned uploading of player photos, identity proofs, and payment screenshots.
- **🔐 Admin Control Panel:** Secure login to approve, reject, or delete player registrations with real-time updates.
- **📊 Interactive Roster:** Real-time roster display showcasing confirmed teams and players.
- **🎨 Glassmorphism Design:** Subtle animations, dynamic counters, and modern aesthetics.

---

## 🛠️ Tech Stack

* **Frontend:** React + TypeScript, Vite, Tailwind CSS / Vanilla CSS
* **Database & Auth:** Firebase Firestore, Firebase Authentication
* **Media Hosting:** Cloudinary Image Storage
* **Deployment:** Firebase Hosting

---

## 🚀 Running Locally

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/bilgi-city-cricket-league.git
   cd bilgi-city-cricket-league
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory and add your keys (see `.env.example`):
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

---

## 📄 License

This project is licensed under the MIT License.
