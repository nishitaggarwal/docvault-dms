// ─────────────────────────────────────────────────────────────────────────────
//  useAuth — wraps Firebase Auth, exposes a stable user object + helpers
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import {
  auth,
  loginWithEmail,
  registerWithEmail,
  loginWithGoogle,
  logout,
} from '../firebase'

// Normalise a Firebase user → our internal user shape (matches old seedData shape)
function normalizeUser(fbUser) {
  if (!fbUser) return null
  const email = fbUser.email || ''
  // Mark known admin emails as admin role
  const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '').split(',').map(e => e.trim())
  const role = adminEmails.includes(email) ? 'admin' : 'user'
  return {
    id:      fbUser.uid,
    name:    fbUser.displayName || email.split('@')[0],
    email,
    role,
    status:  'active',
    created: fbUser.metadata?.creationTime?.slice(0, 10) || '—',
    photoURL: fbUser.photoURL || null,
  }
}

export function useAuth() {
  const [user,    setUser]    = useState(undefined)   // undefined = loading
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  // ── Listen to Firebase auth state changes ─────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, fbUser => {
      setUser(normalizeUser(fbUser))
    })
    return unsub
  }, [])

  // ── Email login ───────────────────────────────────────────────────────────
  const signInEmail = async (email, password) => {
    setLoading(true)
    setError('')
    try {
      await loginWithEmail(email, password)
      // onAuthStateChanged will update user
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  // ── Email register ────────────────────────────────────────────────────────
  const signUpEmail = async (email, password, displayName) => {
    setLoading(true)
    setError('')
    try {
      await registerWithEmail(email, password, displayName)
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  // ── Google sign-in (also used for Drive connection) ───────────────────────
  const signInGoogle = async () => {
    setLoading(true)
    setError('')
    try {
      const { accessToken } = await loginWithGoogle()
      // Store Drive token for the Drive hook to pick up
      if (accessToken) sessionStorage.setItem('gdrive_access_token', accessToken)
    } catch (err) {
      setError(friendlyError(err.code))
    } finally {
      setLoading(false)
    }
  }

  // ── Sign out ──────────────────────────────────────────────────────────────
  const signOut = async () => {
    await logout()
    sessionStorage.clear()
  }

  return { user, loading, error, setError, signInEmail, signUpEmail, signInGoogle, signOut }
}

// ── Map Firebase error codes → human-readable messages ───────────────────────
function friendlyError(code = '') {
  const map = {
    'auth/user-not-found':       'No account found with this email.',
    'auth/wrong-password':       'Incorrect password.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password':        'Password must be at least 6 characters.',
    'auth/invalid-email':        'Please enter a valid email address.',
    'auth/too-many-requests':    'Too many attempts. Please try again later.',
    'auth/popup-closed-by-user': 'Sign-in popup was closed.',
    'auth/cancelled-popup-request': 'Sign-in was cancelled.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  }
  return map[code] || 'Something went wrong. Please try again.'
}
