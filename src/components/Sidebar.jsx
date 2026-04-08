import Icon from './Icon'
import { S } from '../styles/styles'

export default function Sidebar({ page, setPage, user, gDriveConnected, oneDriveConnected }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard',    icon: 'home' },
    { id: 'local',     label: 'Local Files',  icon: 'file' },
    { id: 'gdrive',    label: 'Google Drive', icon: 'drive' },
    { id: 'onedrive',  label: 'OneDrive',     icon: 'onedrive' },
    { id: 'search',    label: 'Search',       icon: 'search' },
  ]

  const adminItems = user.role === 'admin'
    ? [{ id: 'admin', label: 'Admin Panel', icon: 'users' }, { id: 'settings', label: 'Settings', icon: 'settings' }]
    : [{ id: 'settings', label: 'Settings', icon: 'settings' }]

  return (
    <aside style={S.sidebar}>
      <div style={S.sideLabel}>Navigation</div>

      {navItems.map(n => (
        <div key={n.id} style={S.sideItem(page === n.id)} onClick={() => setPage(n.id)}>
          <Icon name={n.icon} size={16} color={page === n.id ? '#818cf8' : '#64748b'} />
          {n.label}
          {n.id === 'gdrive' && (
            <span style={{ marginLeft: 'auto', ...S.badge(gDriveConnected ? '#10b981' : '#64748b'), fontSize: 10 }}>
              {gDriveConnected ? 'ON' : 'OFF'}
            </span>
          )}
          {n.id === 'onedrive' && (
            <span style={{ marginLeft: 'auto', ...S.badge(oneDriveConnected ? '#10b981' : '#64748b'), fontSize: 10 }}>
              {oneDriveConnected ? 'ON' : 'OFF'}
            </span>
          )}
        </div>
      ))}

      {user.role === 'admin' && <div style={S.sideLabel}>Admin</div>}

      {adminItems.map(n => (
        <div key={n.id} style={S.sideItem(page === n.id)} onClick={() => setPage(n.id)}>
          <Icon name={n.icon} size={16} color={page === n.id ? '#818cf8' : '#64748b'} />
          {n.label}
        </div>
      ))}

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* User card */}
      <div style={{
        background: 'rgba(99,102,241,0.06)', borderRadius: 10,
        padding: '12px 14px', marginTop: 12,
      }}>
        <div style={{ fontSize: 11.5, color: '#64748b', marginBottom: 6 }}>Signed in as</div>
        <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {user.name}
        </div>
        <div style={{ fontSize: 11, color: '#475569', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {user.email}
        </div>
      </div>
    </aside>
  )
}
