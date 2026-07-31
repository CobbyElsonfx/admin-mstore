# MoMo Admin Dashboard

Admin web dashboard for the MoMo Agent Automation App. Built with Next.js (App Router), JavaScript, Tailwind CSS, shadcn/ui, Firebase, React Hook Form, and Zod.

## Features

- **Admin Authentication** ΓÇö Firebase Auth with admin-only access via `admins` collection
- **Dashboard Home** ΓÇö Summary stats, recent orders, recent submissions
- **Store Products** ΓÇö CRUD, image upload, stock and availability management
- **Store Orders** ΓÇö Search, filter, view details, update status
- **Form Submissions** ΓÇö Filter, approve/reject, view and download documents
- **Users / Agents** ΓÇö Search, activate/suspend, view orders and submissions
- **Reports** ΓÇö Sales, orders, submissions analytics with date filters
- **Settings** ΓÇö Store/forms toggles, support contact, app share link

## Tech Stack

- Next.js 16 (App Router)
- JavaScript (.js / .jsx only)
- Tailwind CSS v4
- shadcn/ui components
- Firebase Auth, Firestore, Storage
- React Hook Form + Zod

## Getting Started

### 1. Install dependencies

```bash
cd admin-dashboard
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Firebase project credentials:

```bash
cp .env.example .env.local
```

### 3. Firebase setup

#### Authentication
Create admin users in Firebase Authentication (Email/Password).

#### Firestore collections
- `admins` ΓÇö Document ID = Firebase Auth UID. Fields: `email`, `role` (optional)
- `users` ΓÇö Agent/user profiles
- `storeProducts` ΓÇö Store inventory
- `storeOrders` ΓÇö Agent orders
- `formSubmissions` ΓÇö Registration form submissions
- `appSettings` ΓÇö Document ID: `global`

#### Storage paths
- `products/{productId}/image` ΓÇö Product images
- `submissions/{submissionId}/{documentName}` ΓÇö Form documents

#### Admin access
Add an admin document for each authorized user:

```
admins/{firebaseAuthUid}
  email: "admin@example.com"
  role: "admin"
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in at `/login`.

## Project Structure

```
admin-dashboard/
Γö£ΓöÇΓöÇ app/
Γöé   Γö£ΓöÇΓöÇ dashboard/          # Protected admin routes
Γöé   Γö£ΓöÇΓöÇ login/              # Admin login
Γöé   ΓööΓöÇΓöÇ layout.js           # Root layout with AuthProvider
Γö£ΓöÇΓöÇ components/
Γöé   Γö£ΓöÇΓöÇ auth/               # Login form
Γöé   Γö£ΓöÇΓöÇ layout/             # Sidebar, Topbar, DashboardShell
Γöé   Γö£ΓöÇΓöÇ shared/             # Reusable components
Γöé   ΓööΓöÇΓöÇ ui/                 # shadcn/ui components
Γö£ΓöÇΓöÇ firebase/               # Firebase config and auth helpers
Γö£ΓöÇΓöÇ hooks/                  # React hooks (useAuth)
Γö£ΓöÇΓöÇ lib/                    # Utils and Zod validators
Γö£ΓöÇΓöÇ services/               # Firestore and Storage services
ΓööΓöÇΓöÇ utils/                  # Constants, formatters, status helpers
```

## Security Notes

- Only users with a matching document in the `admins` collection can access the dashboard
- Configure Firestore Security Rules to restrict write access to authenticated admins
- Configure Storage Rules to protect uploads
- Never commit `.env.local` or service account keys

## Production Build

```bash
npm run build
npm start
```
