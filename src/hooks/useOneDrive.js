// ─────────────────────────────────────────────────────────────────────────────
//  useOneDrive — real Microsoft Graph API integration (PKCE OAuth 2.0)
//
//  Flow:
//    1. User clicks "Connect OneDrive"
//    2. We redirect to Microsoft's login/consent page (PKCE, no client_secret)
//    3. After consent, Microsoft redirects back with ?code=…
//    4. We exchange the code for tokens via the token endpoint
//    5. We store access_token in sessionStorage and fetch files
//
//  REQUIRED env vars:
//    VITE_MS_CLIENT_ID   — your Azure app registration client ID
//    VITE_MS_REDIRECT_URI — must match what you registered in Azure
//                           e.g. http://localhost:5173/auth/onedrive/callback
//                           or   https://your-app.vercel.app/auth/onedrive/callback
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback, useEffect } from 'react'

const GRAPH_API    = 'https://graph.microsoft.com/v1.0'
const TOKEN_KEY    = 'onedrive_access_token'
const VERIFIER_KEY = 'pkce_code_verifier'

const CLIENT_ID    = import.meta.env.VITE_MS_CLIENT_ID
const REDIRECT_URI = import.meta.env.VITE_MS_REDIRECT_URI ||
                     `${window.location.origin}/auth/onedrive/callback`

// ── PKCE helpers ──────────────────────────────────────────────────────────────
async function generateCodeVerifier() {
  const array = new Uint8Array(64)
  crypto.getRandomValues(array)
  return btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

async function generateCodeChallenge(verifier) {
  const data    = new TextEncoder().encode(verifier)
  const digest  = await crypto.subtle.digest('SHA-256', data)
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

// ── Map OneDrive types → our internal type labels ─────────────────────────────
function driveItemToType(item) {
  if (!item.file) return 'folder'
  const mime = item.file.mimeType || ''
  if (mime.includes('pdf'))         return 'pdf'
  if (mime.includes('image'))       return 'image'
  if (mime.includes('spreadsheet') || mime.includes('excel')) return 'xlsx'
  if (mime.includes('presentation') || mime.includes('powerpoint')) return 'pptx'
  if (mime.includes('word') || mime.includes('document'))     return 'docx'
  if (mime.includes('text'))        return 'txt'
  if (mime.includes('zip'))         return 'zip'
  // fall back to extension
  const ext = (item.name || '').split('.').pop()?.toLowerCase()
  return ext || 'file'
}

function formatBytes(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 ** 2)  return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 ** 3)  return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`
}

function normalizeOneDriveItem(item) {
  return {
    id:        `o_${item.id}`,
    driveId:   item.id,
    name:      item.name,
    type:      driveItemToType(item),
    size:      formatBytes(item.size),
    modified:  item.lastModifiedDateTime?.slice(0, 10) || '—',
    source:    'OneDrive',
    webUrl:    item.webUrl || null,
    content:   'OneDrive file',
  }
}

export function useOneDrive() {
  const [files,     setFiles]     = useState([])
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)
  const [connected, setConnected] = useState(
    () => !!sessionStorage.getItem(TOKEN_KEY)
  )

  // ── On mount: check if we returned from Microsoft OAuth redirect ──────────
  useEffect(() => {
    const url    = new URL(window.location.href)
    const code   = url.searchParams.get('code')
    const state  = url.searchParams.get('state')
    if (code && state === 'onedrive_auth') {
      // Clean URL so reloading doesn't re-trigger
      window.history.replaceState({}, '', window.location.pathname)
      exchangeCodeForToken(code)
    }
    // If already connected, load files on mount
    if (sessionStorage.getItem(TOKEN_KEY)) fetchFiles()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Step 1: Redirect to Microsoft login ───────────────────────────────────
  const connect = useCallback(async () => {
    if (!CLIENT_ID) {
      setError('VITE_MS_CLIENT_ID is not set. Check your .env file.')
      return
    }
    const verifier   = await generateCodeVerifier()
    const challenge  = await generateCodeChallenge(verifier)
    sessionStorage.setItem(VERIFIER_KEY, verifier)

    const params = new URLSearchParams({
      client_id:             CLIENT_ID,
      response_type:         'code',
      redirect_uri:          REDIRECT_URI,
      scope:                 'Files.Read Files.ReadWrite offline_access User.Read',
      code_challenge:        challenge,
      code_challenge_method: 'S256',
      state:                 'onedrive_auth',
    })
    window.location.href =
      `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?${params}`
  }, [])

  // ── Step 2: Exchange auth code for access token ───────────────────────────
  async function exchangeCodeForToken(code) {
    setLoading(true)
    setError(null)
    try {
      const verifier = sessionStorage.getItem(VERIFIER_KEY)
      if (!verifier) throw new Error('PKCE verifier missing.')

      const body = new URLSearchParams({
        client_id:     CLIENT_ID,
        grant_type:    'authorization_code',
        code,
        redirect_uri:  REDIRECT_URI,
        code_verifier: verifier,
      })
      const res = await fetch(
        'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      )
      const data = await res.json()
      if (data.error) throw new Error(data.error_description || data.error)

      sessionStorage.setItem(TOKEN_KEY, data.access_token)
      if (data.refresh_token)
        sessionStorage.setItem('onedrive_refresh_token', data.refresh_token)
      sessionStorage.removeItem(VERIFIER_KEY)
      setConnected(true)
      await fetchFiles(data.access_token)
    } catch (err) {
      setError(err.message)
      console.error('[OneDrive] token exchange error:', err)
    } finally {
      setLoading(false)
    }
  }

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem('onedrive_refresh_token')
    setConnected(false)
    setFiles([])
  }, [])

  // ── Fetch files from Microsoft Graph ──────────────────────────────────────
  const fetchFiles = useCallback(async (tokenOverride) => {
    const token = tokenOverride || sessionStorage.getItem(TOKEN_KEY)
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `${GRAPH_API}/me/drive/root/children?$select=id,name,file,size,lastModifiedDateTime,webUrl&$top=50&$orderby=lastModifiedDateTime desc`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      if (res.status === 401) {
        // Try to refresh
        const refreshed = await tryRefresh()
        if (refreshed) { await fetchFiles(refreshed); return }
        disconnect()
        throw new Error('OneDrive session expired. Please reconnect.')
      }
      if (!res.ok) throw new Error(`Graph API error: ${res.status}`)
      const data = await res.json()
      // Filter out folders
      const items = (data.value || []).filter(i => i.file)
      setFiles(items.map(normalizeOneDriveItem))
    } catch (err) {
      setError(err.message)
      console.error('[OneDrive] fetchFiles error:', err)
    } finally {
      setLoading(false)
    }
  }, [disconnect])

  // ── Attempt token refresh ─────────────────────────────────────────────────
  async function tryRefresh() {
    const refreshToken = sessionStorage.getItem('onedrive_refresh_token')
    if (!refreshToken) return null
    try {
      const body = new URLSearchParams({
        client_id:     CLIENT_ID,
        grant_type:    'refresh_token',
        refresh_token: refreshToken,
        scope:         'Files.Read Files.ReadWrite offline_access User.Read',
      })
      const res  = await fetch(
        'https://login.microsoftonline.com/common/oauth2/v2.0/token',
        { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      )
      const data = await res.json()
      if (data.access_token) {
        sessionStorage.setItem(TOKEN_KEY, data.access_token)
        if (data.refresh_token)
          sessionStorage.setItem('onedrive_refresh_token', data.refresh_token)
        return data.access_token
      }
    } catch { /* ignore */ }
    return null
  }

  // ── Delete a file ─────────────────────────────────────────────────────────
  const deleteFile = useCallback(async (file) => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (!token || !file.driveId) return
    try {
      await fetch(`${GRAPH_API}/me/drive/items/${file.driveId}`, {
        method:  'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      setFiles(prev => prev.filter(f => f.id !== file.id))
    } catch (err) {
      console.error('[OneDrive] deleteFile error:', err)
    }
  }, [])

  const refresh = useCallback(() => fetchFiles(), [fetchFiles])

  return {
    files, setFiles, loading, error,
    connected, connect, disconnect, refresh, deleteFile,
  }
}
