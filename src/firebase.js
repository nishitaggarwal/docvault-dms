// ─────────────────────────────────────────────────────────────────────────────
//  Firebase Configuration — DocVault DMS
//  Replace every placeholder below with your own Firebase project values.
//  Get them from: Firebase Console → Project Settings → Your Apps → SDK config
// ─────────────────────────────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

const app      = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db   = getFirestore(app)

// ── Google provider (scoped for Drive access) ────────────────────────────────
export const googleProvider = new GoogleAuthProvider()
googleProvider.addScope('https://www.googleapis.com/auth/drive.readonly')
googleProvider.addScope('https://www.googleapis.com/auth/drive.file')
googleProvider.setCustomParameters({ access_type: 'offline', prompt: 'consent' })

// ── Auth helpers ─────────────────────────────────────────────────────────────
export async function loginWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password)
  return cred.user
}

export async function registerWithEmail(email, password, displayName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName })
  return cred.user
}

export async function loginWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider)
  // The credential contains the Google access token needed for Drive API
  const credential = GoogleAuthProvider.credentialFromResult(result)
  return { user: result.user, accessToken: credential?.accessToken }
}

export async function logout() {
  await signOut(auth)
}
