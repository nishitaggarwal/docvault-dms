// ─────────────────────────────────────────────────────────────────────────────
//  useGoogleDrive — real Google Drive REST API integration
//
//  FIX: Removed the circular fetchFiles→disconnect dependency that caused
//  stale closure bug. fetchFiles is now a plain async function so it can
//  be called from connect() directly with the fresh token.
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback, useRef } from 'react'
import { loginWithGoogle } from '../firebase'

const DRIVE_API = 'https://www.googleapis.com/drive/v3'
const TOKEN_KEY = 'gdrive_access_token'

function mimeToType(mime = '') {
  if (mime.includes('pdf'))                                        return 'pdf'
  if (mime.includes('image'))                                      return 'image'
  if (mime.includes('spreadsheet') || mime.includes('excel'))      return 'xlsx'
  if (mime.includes('presentation') || mime.includes('powerpoint'))return 'pptx'
  if (mime.includes('document') || mime.includes('word'))          return 'docx'
  if (mime.includes('text'))                                       return 'txt'
  if (mime.includes('zip') || mime.includes('compressed'))         return 'zip'
  // fallback: use file extension
  return 'file'
}

function formatBytes(bytes) {
  const n = Number(bytes)
  if (!n || isNaN(n)) return '—'
  if (n < 1024)        return `${n} B`
  if (n < 1024 ** 2)   return `${(n / 1024).toFixed(1)} KB`
  if (n < 1024 ** 3)   return `${(n / 1024 ** 2).toFixed(1)} MB`
  return `${(n / 1024 ** 3).toFixed(1)} GB`
}

function normalizeDriveFile(f) {
  // Google Docs / Sheets / Slides have no `size` — they live only in Google's format
  const type = mimeToType(f.mimeType || '')
  return {
    id:          `g_${f.id}`,
    driveId:     f.id,
    name:        f.name,
    type,
    mimeType:    f.mimeType,
    size:        formatBytes(f.size),          // may be '—' for Google-native docs
    modified:    f.modifiedTime ? f.modifiedTime.slice(0, 10) : '—',
    source:      'Google Drive',
    webViewLink: f.webViewLink || null,
    content:     'Google Drive file',
  }
}

// ── plain async helper (not a hook callback) ─────────────────────────────────
async function _fetchDriveFiles(token) {
  const params = new URLSearchParams({
    pageSize: '100',
    fields:   'files(id,name,mimeType,size,modifiedTime,webViewLink)',
    orderBy:  'modifiedTime desc',
    // include Google-native docs (they have no size but are still files)
    q:        "trashed=false and mimeType!='application/vnd.google-apps.folder'",
  })
  const res = await fetch(`${DRIVE_API}/files?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (res.status === 401) throw new Error('TOKEN_EXPIRED')
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error?.message || `Drive API error ${res.status}`)
  }
  const data = await res.json()
  return (data.files || []).map(normalizeDriveFile)
}

export function useGoogleDrive() {
  const [files,     setFiles]     = useState([])
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)
  const [connected, setConnected] = useState(
    () => !!sessionStorage.getItem(TOKEN_KEY)
  )

  // ── Connect ───────────────────────────────────────────────────────────────
  const connect = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const { accessToken } = await loginWithGoogle()
      if (!accessToken) throw new Error(
        'No access token from Google. Make sure Google Drive scopes are enabled in Firebase console.'
      )
      sessionStorage.setItem(TOKEN_KEY, accessToken)
      setConnected(true)
      // Call the plain helper — no stale closure risk
      const fetched = await _fetchDriveFiles(accessToken)
      setFiles(fetched)
    } catch (err) {
      if (err.message === 'TOKEN_EXPIRED') {
        sessionStorage.removeItem(TOKEN_KEY)
        setConnected(false)
        setError('Session expired — please reconnect.')
      } else {
        setError(err.message || 'Failed to connect Google Drive.')
      }
      console.error('[GDrive] connect error:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    setConnected(false)
    setFiles([])
    setError(null)
  }, [])

  // ── Refresh ───────────────────────────────────────────────────────────────
  const refresh = useCallback(async () => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const fetched = await _fetchDriveFiles(token)
      setFiles(fetched)
    } catch (err) {
      if (err.message === 'TOKEN_EXPIRED') {
        sessionStorage.removeItem(TOKEN_KEY)
        setConnected(false)
        setFiles([])
        setError('Session expired — please reconnect Google Drive.')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Delete ────────────────────────────────────────────────────────────────
  const deleteFile = useCallback(async (file) => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (!token || !file.driveId) return
    try {
      const res = await fetch(`${DRIVE_API}/files/${file.driveId}`, {
        method:  'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok || res.status === 204) {
        setFiles(prev => prev.filter(f => f.id !== file.id))
      }
    } catch (err) {
      console.error('[GDrive] deleteFile error:', err)
    }
  }, [])

  return {
    files, setFiles, loading, error,
    connected, connect, disconnect, refresh, deleteFile,
  }
}
