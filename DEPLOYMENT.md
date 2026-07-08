# Bilgi City Cricket League — Firebase + Cloudinary Deployment Guide

## Stack

| Service | Provider | Purpose |
|---------|----------|---------|
| Authentication | Firebase Auth | Admin login (email + password) |
| Database | Firebase Firestore | Player registrations, status, URLs |
| File Storage | **Cloudinary** | Photos, identity proofs, payment screenshots |
| Hosting | Firebase Hosting | Production web app |

---

## Prerequisites

- Node.js 18+
- Firebase CLI: `npm install -g firebase-tools`
- A Firebase project at https://console.firebase.google.com
- A free Cloudinary account at https://cloudinary.com

---

## Step 1: Create Firebase Project

1. Go to https://console.firebase.google.com
2. Click **Add project** → Name it (e.g., `bilgi-city-cricket-league`)
3. **Create project**

---

## Step 2: Enable Firebase Services

### Firestore Database
1. Left sidebar → **Build → Firestore Database**
2. **Create database** → **Production mode**
3. Select location: `asia-south1` (India)

### Firebase Authentication
1. Left sidebar → **Build → Authentication → Get started**
2. **Sign-in method** tab → **Email/Password** → Enable → Save
3. **Users** tab → **Add user**
   - Email: `admin@bcl2026.com` (or your preferred email)
   - Password: Choose a strong password

---

## Step 3: Set Up Cloudinary

### 3a. Create a Cloudinary Account
1. Go to https://cloudinary.com and sign up for a **free account**
2. Note your **Cloud Name** from the dashboard (top-left)

### 3b. Create an Unsigned Upload Preset
1. Cloudinary Console → **Settings** (gear icon) → **Upload** tab
2. Scroll to **Upload presets** → Click **Add upload preset**
3. Configure:
   - **Preset name**: `bcl_unsigned` (or any name — note it down)
   - **Signing mode**: `Unsigned` ← **critical**
   - **Folder**: `bcl-2026` (optional, organises files)
   - **Allowed formats**: `jpg, jpeg, png, pdf`
   - **Max file size**: `5000000` (5 MB)
4. Click **Save**

> [!IMPORTANT]
> The preset MUST be set to **Unsigned** — signed presets require a server to generate signatures, which this app does not have.

---

## Step 4: Initialize Firestore Counter

Before the first registration, create the ID counter document:

1. Firebase Console → **Firestore Database**
2. **Start collection** → Collection ID: `settings`
3. **Add document** → Document ID: `counter`
4. Add field: `lastRegistrationNumber` → type **number** → value `0`
5. **Save**

---

## Step 5: Configure Environment Variables

```bash
# Copy the template
cp .env.example .env
```

Edit `.env` and fill in:
```env
# Firebase
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

# Cloudinary
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=bcl_unsigned
```

> **Where to find Firebase values**: Firebase Console → Project Settings → Your apps → Web app → SDK setup

> **Where to find Cloudinary values**: Cloudinary Console → Dashboard (Cloud Name) + Settings → Upload Presets (Preset Name)

---

## Step 6: Build & Deploy

```bash
# Install dependencies
npm install

# Test locally first
npm run dev

# Login to Firebase
firebase login

# Associate with your Firebase project
firebase use --add
# Select your project, alias: default

# Build production bundle
npm run build

# Deploy hosting + Firestore rules
firebase deploy

# Or individually:
firebase deploy --only hosting
firebase deploy --only firestore:rules
```

---

## Step 7: Verify

After deployment at `https://your-project.web.app`:

- ✅ Registration form submits → Firestore document created with Cloudinary URLs
- ✅ Uploaded files appear in Cloudinary Media Library (`bcl-2026/` folder)
- ✅ Admin login works with Firebase Auth credentials
- ✅ Admin can view player photos loaded from Cloudinary URLs
- ✅ Admin Approve/Reject updates Firestore correctly
- ✅ Admin Delete removes the Firestore document

---

## Cloudinary Asset Management

### Viewing Uploaded Files
Cloudinary Console → **Media Library** → Browse the `bcl-2026/` folder

### Deleting Orphaned Assets (After Player Delete)
When an admin deletes a player, the Firestore document is removed but the Cloudinary assets remain (because deleting via Cloudinary's API requires a server-side signed request).

To clean up Cloudinary assets:
1. Cloudinary Console → **Media Library**
2. Filter by **Tag** → `bcl-2026` or the specific `registrationId`
3. Select files → Delete

### File Organisation in Cloudinary
```
bcl-2026/
├── player-photos/
│   └── BCL-2026-0001_player_photos.jpg
├── identity-proofs/
│   └── BCL-2026-0001_identity_proofs.jpg
└── payment-screenshots/
    └── BCL-2026-0001_payment_screenshots.jpg
```

---

## Firestore Security Rules

See `firestore.rules` in the project root.

| Operation | Who can do it |
|-----------|---------------|
| Create player | Anyone (public registration) |
| Read players | Authenticated admin only |
| Update player status | Authenticated admin only |
| Delete player | Authenticated admin only |

---

## Environment Variables for CI/CD

```yaml
env:
  VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
  VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
  VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
  VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
  VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
  VITE_CLOUDINARY_CLOUD_NAME: ${{ secrets.VITE_CLOUDINARY_CLOUD_NAME }}
  VITE_CLOUDINARY_UPLOAD_PRESET: ${{ secrets.VITE_CLOUDINARY_UPLOAD_PRESET }}
```

---

## Registration ID Format

```
BCL-2026-0001
BCL-2026-0002
...
```
Generated atomically via Firestore transaction — no duplicates possible even under concurrent submissions.

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Cloudinary is not configured" error | Check `.env` has `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` |
| Upload returns 401/400 | Verify preset is set to **Unsigned** in Cloudinary settings |
| "Missing or insufficient permissions" | Deploy Firestore rules: `firebase deploy --only firestore:rules` |
| Admin login fails | Verify email/password in Firebase Auth console → Users tab |
| Images not showing in admin | Admin must be logged in — Firestore rules require auth to read |
| Counter not incrementing | Create `settings/counter` document with `lastRegistrationNumber: 0` |
