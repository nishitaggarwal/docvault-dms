# DocVault DMS — Integration & Deployment Guide

## What was integrated

| Feature | Before | After |
|---|---|---|
| Authentication | Fake `USERS_DB` array | **Real Firebase Auth** (email + Google) |
| Google Drive | Static seed files | **Real Google Drive REST API** (OAuth 2.0) |
| OneDrive | Static seed files | **Real Microsoft Graph API** (PKCE OAuth 2.0) |
| Deployment | Local only | **Vercel-ready** with SPA routing |

---

## STEP 1 — Set up Firebase

### 1.1 Create a Firebase project
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → give it a name (e.g. `docvault-dms`) → Continue
3. Disable Google Analytics if you don't need it → **Create project**

### 1.2 Enable Authentication
1. In your project, click **Authentication** in the left sidebar
2. Click **Get started**
3. Under **Sign-in method**, enable:
   - **Email/Password** → toggle on → Save
   - **Google** → toggle on → enter your support email → Save

### 1.3 Get your Firebase config
1. Click the **gear icon** (Project Settings) → **Your apps**
2. Click the **`</>`** (Web) icon → register app with a nickname → **Register app**
3. Copy the `firebaseConfig` object — you'll need these values for your `.env` file

### 1.4 (Optional) Enable Firestore
If you want to store user profiles and activity logs in the cloud:
1. Click **Firestore Database** → **Create database**
2. Start in **test mode** for now → Next → choose a region → Enable

---

## STEP 2 — Set up Google Drive API

### 2.1 Enable the API
1. Go to [https://console.cloud.google.com](https://console.cloud.google.com)
2. Select (or create) a project — **use the same Google account as your Firebase project**
3. Go to **APIs & Services** → **Library**
4. Search **Google Drive API** → Click it → **Enable**

### 2.2 Configure OAuth consent screen
1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** → Create
3. Fill in:
   - App name: `DocVault DMS`
   - User support email: your email
   - Developer contact: your email
4. Click **Save and Continue** through Scopes and Test Users
5. Under **Test users**, add your own Google email (needed while app is in Testing mode)

### 2.3 Add your Firebase domain as an authorized origin
1. Go to **APIs & Services** → **Credentials**
2. Click your **OAuth 2.0 Client ID** (Firebase creates one automatically)
3. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173`
   - `https://your-app.vercel.app` (add this after you deploy)
4. Save

> **Why this works with Firebase:** When users click "Continue with Google" in the app,
> Firebase opens a Google OAuth popup scoped for Drive access. The access token returned
> is passed directly to the Google Drive REST API.

---

## STEP 3 — Set up OneDrive (Microsoft Azure)

### 3.1 Register an Azure application
1. Go to [https://portal.azure.com](https://portal.azure.com) — sign in with a Microsoft account
2. Search for **App registrations** → **New registration**
3. Fill in:
   - Name: `DocVault DMS`
   - Supported account types: **Accounts in any organizational directory and personal Microsoft accounts**
   - Redirect URI: choose **Single-page application (SPA)** and enter:
     `http://localhost:5173/auth/onedrive/callback`
4. Click **Register**
5. Copy the **Application (client) ID** — this is your `VITE_MS_CLIENT_ID`

### 3.2 Configure API permissions
1. In your app registration, click **API permissions** → **Add a permission**
2. Choose **Microsoft Graph** → **Delegated permissions**
3. Add: `Files.Read`, `Files.ReadWrite`, `offline_access`, `User.Read`
4. Click **Add permissions**
5. Click **Grant admin consent** (if you're the tenant admin) — otherwise users will see a consent screen

### 3.3 Add production redirect URI (after Vercel deploy)
1. Go back to **Authentication** in your Azure app registration
2. Add another redirect URI:
   `https://your-app.vercel.app/auth/onedrive/callback`
3. Save

> **How the PKCE flow works:** No client secret is needed! The app generates a
> `code_verifier` and `code_challenge` locally, redirects to Microsoft login,
> gets back an auth code, then exchanges it for tokens — all in the browser.

---

## STEP 4 — Create your .env file

In the root of the project, create a file named `.env` (copy from `.env.example`):

```env
# Firebase
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=docvault-dms.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=docvault-dms
VITE_FIREBASE_STORAGE_BUCKET=docvault-dms.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

# Microsoft / OneDrive
VITE_MS_CLIENT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
VITE_MS_REDIRECT_URI=http://localhost:5173/auth/onedrive/callback

# Admin emails (comma-separated, no spaces)
VITE_ADMIN_EMAILS=nishit@juit.ac.in
```

> **Never commit `.env` to GitHub.** It is already in `.gitignore`.

---

## STEP 5 — Install and run locally

```bash
cd docvault-integrated
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

**Test the flows:**
- Register with email → you'll see it appear in Firebase Console → Authentication → Users
- Sign in with Google → click Connect Google Drive in Settings to list real files
- Click Connect OneDrive → you'll be redirected to Microsoft login

---

## STEP 6 — Push to GitHub

```bash
# 1. Initialize git (if not already done)
cd docvault-integrated
git init

# 2. Create a repository on GitHub
#    Go to https://github.com/new
#    Name it: docvault-dms
#    Leave it empty (no README, no .gitignore)

# 3. Connect and push
git remote add origin https://github.com/YOUR_USERNAME/docvault-dms.git
git add .
git commit -m "feat: add Firebase auth + real Google Drive & OneDrive integration"
git branch -M main
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

---

## STEP 7 — Deploy to Vercel

### 7.1 Import the repository
1. Go to [https://vercel.com](https://vercel.com) → **Add New Project**
2. Import your `docvault-dms` GitHub repository
3. Framework preset will auto-detect as **Vite** — leave defaults

### 7.2 Add environment variables
Before clicking Deploy, scroll to **Environment Variables** and add each key from your `.env`:

| Key | Value |
|---|---|
| `VITE_FIREBASE_API_KEY` | your value |
| `VITE_FIREBASE_AUTH_DOMAIN` | your value |
| `VITE_FIREBASE_PROJECT_ID` | your value |
| `VITE_FIREBASE_STORAGE_BUCKET` | your value |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | your value |
| `VITE_FIREBASE_APP_ID` | your value |
| `VITE_MS_CLIENT_ID` | your value |
| `VITE_MS_REDIRECT_URI` | `https://your-app.vercel.app/auth/onedrive/callback` |
| `VITE_ADMIN_EMAILS` | `nishit@juit.ac.in` |

### 7.3 Deploy
Click **Deploy**. Vercel will build and publish your app.

### 7.4 Post-deploy: update allowed origins

**Firebase Console:**
1. Go to Authentication → Settings → Authorized domains
2. Add your Vercel domain: `your-app.vercel.app`

**Google Cloud Console:**
1. APIs & Services → Credentials → your OAuth client
2. Add to Authorized JavaScript origins: `https://your-app.vercel.app`

**Azure Portal:**
1. App registrations → DocVault DMS → Authentication
2. Add redirect URI: `https://your-app.vercel.app/auth/onedrive/callback`

---

## Architecture summary

```
User Browser
    │
    ├─ Firebase Auth ──────────────────► Firebase (Google servers)
    │   (email/password, Google popup)     stores user accounts
    │
    ├─ Google Drive API ───────────────► Google Drive REST API
    │   (access token from Firebase         lists/reads your files
    │    Google sign-in)
    │
    └─ OneDrive (PKCE) ────────────────► Microsoft Graph API
        (redirect → Microsoft login          lists/reads your files
         → code exchange → token)
```

No backend server is needed — everything runs client-side with OAuth 2.0.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `auth/unauthorized-domain` | Add your domain to Firebase → Authentication → Authorized domains |
| Google Drive shows "Access blocked" | Add your email as a Test User in Google Cloud → OAuth consent screen |
| OneDrive redirect doesn't work | Check that `VITE_MS_REDIRECT_URI` matches exactly what's registered in Azure |
| Files not loading after login | Check browser console for 401 errors — token may have expired, try disconnecting and reconnecting |
| Vercel build fails | Make sure all `VITE_*` env vars are set in Vercel project settings |
