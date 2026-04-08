import Icon, { fileIconName } from '../components/Icon'
import { S, getFileColor, sourceColor, colors } from '../styles/styles'

export default function Dashboard({
  user, allFiles,
  localFileCount = 0,
  gDriveFileCount = 0,
  oneDriveFileCount = 0,
  gDriveConnected,
  oneDriveConnected,
  localFolderName,
}) {
  const stats = [
    {
      label: localFolderName ? `Local (${localFolderName})` : 'Local Files',
      val: localFileCount,
      icon: 'file',
      color: '#818cf8',
    },
    {
      label: 'Google Drive',
      val: gDriveConnected ? gDriveFileCount : '—',
      icon: 'drive',
      color: '#ea4335',
    },
    {
      label: 'OneDrive',
      val: oneDriveConnected ? oneDriveFileCount : '—',
      icon: 'onedrive',
      color: '#0078d4',
    },
    {
      label: 'Total Files',
      val: allFiles.length,
      icon: 'chart',
      color: '#10b981',
    },
  ]

  const recent = [...allFiles]
    .sort((a, b) => (b.modified || '').localeCompare(a.modified || ''))
    .slice(0, 6)

  return (
    <div>
      <div style={S.pageTitle}>Welcome back, {user.name?.split(' ')[0] || 'there'} 👋</div>
      <div style={S.pageSubtitle}>Here's an overview of your document storage</div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14, marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} style={S.statCard}>
            <div style={S.statIcon(s.color)}>
              <Icon name={s.icon} size={22} color={s.color} />
            </div>
            <div>
              <div style={S.statVal}>{s.val}</div>
              <div style={S.statLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        {/* Recent files */}
        <div style={S.card}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Recent Files</div>
          {recent.length === 0 ? (
            <div style={{ color: '#475569', fontSize: 13, padding: '20px 0', textAlign: 'center' }}>
              No files yet — open a local folder or connect a cloud account.
            </div>
          ) : recent.map(f => (
            <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(99,102,241,0.07)' }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: `${getFileColor(f.type)}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon name={fileIconName(f.type)} size={16} color={getFileColor(f.type)} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                <div style={{ fontSize: 11.5, color: '#64748b' }}>{f.modified || '—'}</div>
              </div>
              <span style={S.tag(sourceColor(f.source))}>{f.source}</span>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Cloud accounts */}
          <div style={S.card}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Cloud Accounts</div>
            {[
              { name: 'Google Drive', icon: 'drive',    color: '#ea4335', connected: gDriveConnected },
              { name: 'OneDrive',     icon: 'onedrive', color: '#0078d4', connected: oneDriveConnected },
            ].map(c => (
              <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid rgba(99,102,241,0.07)' }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: `${c.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={c.icon} size={16} color={c.color} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</div>
                  <div style={{ fontSize: 11.5, color: c.connected ? '#10b981' : '#64748b' }}>
                    {c.connected ? 'Connected' : 'Not connected'}
                  </div>
                </div>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: c.connected ? '#10b981' : '#475569' }} />
              </div>
            ))}
          </div>

          {/* Local folder status */}
          <div style={S.card}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14 }}>Local Folder</div>
            {localFolderName ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon name="folder" size={18} color="#818cf8" />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{localFolderName}</div>
                  <div style={{ fontSize: 11.5, color: '#10b981' }}>{localFileCount} file{localFileCount !== 1 ? 's' : ''} loaded</div>
                </div>
              </div>
            ) : (
              <div style={{ fontSize: 13, color: '#475569' }}>
                No folder open. Go to Local Files to browse your device.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
