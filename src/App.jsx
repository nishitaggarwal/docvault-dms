import { useState } from 'react'

// Layout
import Navbar  from './components/Navbar'
import Sidebar from './components/Sidebar'

// Pages
import AuthScreen   from './pages/AuthScreen'
import Dashboard    from './pages/Dashboard'
import FileExplorer from './pages/FileExplorer'
import SearchPage   from './pages/SearchPage'
import AdminPanel   from './pages/AdminPanel'
import SettingsPage from './pages/SettingsPage'

// Hooks — all real integrations
import { useAuth }        from './hooks/useAuth'
import { useLocalFiles }  from './hooks/useLocalFiles'
import { useGoogleDrive } from './hooks/useGoogleDrive'
import { useOneDrive }    from './hooks/useOneDrive'

// Seed data — only for admin user list (swap for Firestore later)
import { USERS_DB } from './data/seedData'

// Styles
import { S } from './styles/styles'

export default function App() {
  // ── Real Firebase auth ────────────────────────────────────────────────────
  const {
    user, loading: authLoading, error: authError, setError: setAuthError,
    signInEmail, signUpEmail, signInGoogle, signOut,
  } = useAuth()

  // ── Navigation ────────────────────────────────────────────────────────────
  const [page, setPage] = useState('dashboard')

  // ── Real local file system integration ────────────────────────────────────
  const localFS = useLocalFiles()

  // ── Real Google Drive integration ─────────────────────────────────────────
  const gDrive = useGoogleDrive()

  // ── Real OneDrive integration ─────────────────────────────────────────────
  const oneDrive = useOneDrive()

  // ── Admin user list ───────────────────────────────────────────────────────
  const [users, setUsers] = useState(USERS_DB)

  // ── Derived: all files merged from all sources ────────────────────────────
  const allFiles = [
    ...localFS.files,
    ...(gDrive.connected   ? gDrive.files   : []),
    ...(oneDrive.connected ? oneDrive.files : []),
  ]

  // ── Loading screen while Firebase resolves auth state ─────────────────────
  if (user === undefined) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0f1e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
        <div style={{ width: 44, height: 44, border: '3px solid rgba(99,102,241,0.2)', borderTopColor: '#818cf8', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <div style={{ color: '#818cf8', fontSize: 14 }}>Loading DocVault…</div>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    )
  }

  // ── Auth guard ────────────────────────────────────────────────────────────
  if (!user) {
    return (
      <AuthScreen
        onSignInEmail={signInEmail}
        onSignUpEmail={signUpEmail}
        onSignInGoogle={signInGoogle}
        loading={authLoading}
        error={authError}
        setError={setAuthError}
      />
    )
  }

  // ── Page renderer ─────────────────────────────────────────────────────────
  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return (
          <Dashboard
            user={user}
            allFiles={allFiles}
            localFileCount={localFS.files.length}
            gDriveFileCount={gDrive.files.length}
            oneDriveFileCount={oneDrive.files.length}
            gDriveConnected={gDrive.connected}
            oneDriveConnected={oneDrive.connected}
            localFolderName={localFS.folderName}
          />
        )

      case 'local':
        return (
          <FileExplorer
            files={localFS.files}
            setFiles={localFS.setFiles}
            title="Local Files"
            source="Local"
            icon="file"
            color="#818cf8"
            // local is always "connected" once a folder is open; use folderName as signal
            connected={localFS.folderName !== null}
            onConnect={localFS.openFolder}
            onDeleteFile={localFS.deleteFile}
            onRenameFile={localFS.renameFile}
            onAddFiles={localFS.addFiles}
            loading={localFS.loading}
            error={localFS.error}
            folderName={localFS.folderName}
            hasFolderAPI={localFS.hasFolderAPI}
            fallbackInputRef={localFS.fallbackInputRef}
            handleFallbackInput={localFS.handleFallbackInput}
            isReal={true}
          />
        )

      case 'gdrive':
        return (
          <FileExplorer
            files={gDrive.files}
            setFiles={gDrive.setFiles}
            title="Google Drive"
            source="Google Drive"
            icon="drive"
            color="#ea4335"
            connected={gDrive.connected}
            onConnect={gDrive.connect}
            onDisconnect={gDrive.disconnect}
            onRefresh={gDrive.refresh}
            onDeleteFile={gDrive.deleteFile}
            loading={gDrive.loading}
            error={gDrive.error}
            isReal={true}
          />
        )

      case 'onedrive':
        return (
          <FileExplorer
            files={oneDrive.files}
            setFiles={oneDrive.setFiles}
            title="OneDrive"
            source="OneDrive"
            icon="onedrive"
            color="#0078d4"
            connected={oneDrive.connected}
            onConnect={oneDrive.connect}
            onDisconnect={oneDrive.disconnect}
            onRefresh={oneDrive.refresh}
            onDeleteFile={oneDrive.deleteFile}
            loading={oneDrive.loading}
            error={oneDrive.error}
            isReal={true}
          />
        )

      case 'search':
        return <SearchPage allFiles={allFiles} />

      case 'admin':
        return <AdminPanel users={users} setUsers={setUsers} />

      case 'settings':
        return (
          <SettingsPage
            user={user}
            gDriveConnected={gDrive.connected}
            setGDriveConnected={(v) => v ? gDrive.connect() : gDrive.disconnect()}
            oneDriveConnected={oneDrive.connected}
            setOneDriveConnected={(v) => v ? oneDrive.connect() : oneDrive.disconnect()}
          />
        )

      default:
        return (
          <Dashboard
            user={user}
            allFiles={allFiles}
            localFileCount={localFS.files.length}
            gDriveFileCount={gDrive.files.length}
            oneDriveFileCount={oneDrive.files.length}
            gDriveConnected={gDrive.connected}
            oneDriveConnected={oneDrive.connected}
            localFolderName={localFS.folderName}
          />
        )
    }
  }

  return (
    <div style={S.app}>
      <Navbar user={user} onLogout={signOut} />
      <div style={S.layout}>
        <Sidebar
          page={page}
          setPage={setPage}
          user={user}
          gDriveConnected={gDrive.connected}
          oneDriveConnected={oneDrive.connected}
        />
        <main style={S.main}>
          {renderPage()}
        </main>
      </div>
    </div>
  )
}
