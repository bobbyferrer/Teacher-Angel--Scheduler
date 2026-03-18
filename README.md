# 👼 Teacher Angel Scheduler

A production-ready scheduling web app for managing tutoring sessions. Parents request slots; admins approve and confirm sessions.

## Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS** (custom design system)
- **Firebase** — Auth (email/password), Firestore (realtime)
- **React Router v6**

---

## Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd teacher-angel-scheduler
npm install
```

### 2. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication → Email/Password**
4. Create a **Firestore Database** (start in production mode)
5. Go to **Project Settings → Your apps → Web** and register a web app
6. Copy the config values

### 3. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your Firebase config values in `.env.local`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 4. Deploy Firestore Rules & Indexes

```bash
npm install -g firebase-tools
firebase login
firebase use --add   # select your project
firebase deploy --only firestore
```

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Creating the First Admin User

Admin accounts must be created manually (there is no public sign-up):

### Step 1 — Create user in Firebase Auth

Go to **Firebase Console → Authentication → Users → Add user**  
Enter an email and password.  
Copy the **UID** shown in the user list.

### Step 2 — Create Firestore document

Go to **Firestore → users collection → Add document**

- Document ID: `<the UID from step 1>`
- Fields:
  ```
  uid       (string)  → <the UID>
  name      (string)  → "Teacher Angel"
  email     (string)  → <the email>
  role      (string)  → "admin"
  createdAt (timestamp) → <now>
  ```

That user can now log in and access the admin dashboard.

---

## Creating Parent Accounts

Same process — create in Auth, then add a Firestore doc with `role: "parent"`.  
Parents cannot sign up themselves by design.

### Parent Firestore document example:
```
uid       → <uid>
name      → "Maria Santos"
email     → "maria@example.com"
role      → "parent"
createdAt → <timestamp>
```

---

## Promoting a User to Admin

In Firestore, find the user document under the `users` collection and change:
```
role: "parent"  →  role: "admin"
```

The change takes effect on their next login.

---

## Seeding Sample Data

After creating an admin and at least one parent, you can seed data via Firestore console or use this helper script in your browser console (after logging in as admin):

```js
// Run in browser console on the app
// Make sure you're logged in as admin first

import { db } from './src/services/firebase/config'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

const slots = [
  { date: '2025-07-07', startTime: '09:00', endTime: '10:00' },
  { date: '2025-07-07', startTime: '10:00', endTime: '11:00' },
  { date: '2025-07-08', startTime: '14:00', endTime: '15:00' },
  { date: '2025-07-09', startTime: '09:00', endTime: '10:00' },
]

for (const slot of slots) {
  await addDoc(collection(db, 'availability_slots'), {
    ...slot,
    status: 'available',
    maxStudents: 1,
    currentBookingsCount: 0,
    createdBy: 'admin-uid-here',
    createdAt: serverTimestamp(),
  })
}
```

---

## Deployment (Firebase Hosting)

```bash
npm run build
firebase deploy --only hosting
```

Your app will be live at `https://<your-project-id>.web.app`

---

## Project Structure

```
src/
  app/              # App entry, AuthContext, router
  components/
    ui/             # Reusable UI: Modal, Badge, StatCard, etc.
    layout/         # AppShell (nav + page wrapper)
  pages/            # One file per route/screen
  routes/           # ProtectedRoute, RoleRoute
  services/
    firebase/       # config, auth, slots, requests, students, sessions, users
  utils/            # formatters (date/time)
```

---

## Booking Flow

```
Parent → requests a slot
           ↓
     status: "pending"
           ↓
Admin reviews → Approve
           ↓
  [Firestore transaction]
  - request.status = "approved"
  - slot.status = "booked"
  - confirmed_sessions doc created
           ↓
Parent sees confirmed session

Admin reviews → Reject
           ↓
  request.status = "rejected"
  slot remains "available"
```

---

## Firestore Collections

| Collection | Purpose |
|---|---|
| `users` | Auth profiles with role |
| `students` | Student records linked to parents |
| `availability_slots` | Time slots admin creates |
| `schedule_requests` | Parent requests (pending/approved/rejected) |
| `confirmed_sessions` | Created on approval (denormalized for fast reads) |

---

## Security Notes

- Parents can only read/write their own data
- Slot booking uses a **Firestore transaction** to prevent race conditions
- No public sign-up — all accounts created by admin
- Firestore rules enforce role separation server-side
