import { useState } from 'react'
import Icon from '../components/Icon'
import { S } from '../styles/styles'
import { ACTIVITY_LOGS, LOCAL_FILES, GDRIVE_FILES, ONEDRIVE_FILES } from '../data/seedData'

const TABS = [
  { id: 'users',   label: 'Users',          icon: 'users'  },
  { id: 'logs',    label: 'Activity Logs',  icon: 'log'    },
  { id: 'stats',   label: 'Statistics',     icon: 'chart'  },
  { id: 'reports', label: 'Reports',        icon: 'report' },
]

export default function AdminPanel({ users, setUsers }) {
  const [tab, setTab] = useState('users')

  const activeCount   = users.filter(u => u.status === 'active').length
  const inactiveCount = users.filter(u => u.status === 'inactive').length

  const toggleStatus = (id) =>
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, status: u.status === 'active' ? 'inactive' : 'active' } : u
    ))

  const totalFiles = LOCAL_FILES.length + GDRIVE_FILES.length + ONEDRIVE_FILES.length

  return (
    <div>
      <div style={S.pageTitle}>Admin Panel</div>
      <div style={S.pageSubtitle}>Monitor and manage system usage</div>

      {/* Quick stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Users',  val: users.length,        color: '#818cf8' },
          { label: 'Active Users', val: activeCount,         color: '#10b981' },
          { label: 'Inactive',     val: inactiveCount,       color: '#ef4444' },
          { label: 'Total Logs',   val: ACTIVITY_LOGS.length, color: '#f59e0b' },
        ].map(s => (
          <div key={s.label} style={S.statCard}>
            <div style={{ flex: 1 }}>
              <div style={{ ...S.statVal, color: s.color }}>{s.val}</div>
              <div style={S.statLabel}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: 'rgba(99,102,241,0.06)', borderRadius: 12, padding: 4, width: 'fit-content', flexWrap: 'wrap' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ ...S.btn(tab === t.id ? 'primary' : 'ghost'), padding: '8px 16px', fontSize: 13 }}>
            <Icon name={t.icon} size={14} />{t.label}
          </button>
        ))}
      </div>

      {/* ── Users tab ── */}
      {tab === 'users' && (
        <div style={S.card}>
          <div style={{ overflowX: 'auto' }}>
            <table style={S.table}>
              <thead>
                <tr>{['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={S.td}><div style={{ fontWeight: 600 }}>{u.name}</div></td>
                    <td style={S.td}><span style={{ color: '#94a3b8' }}>{u.email}</span></td>
                    <td style={S.td}><span style={S.badge(u.role === 'admin' ? '#818cf8' : '#64748b')}>{u.role}</span></td>
                    <td style={S.td}><span style={S.badge(u.status === 'active' ? '#10b981' : '#ef4444')}>{u.status}</span></td>
                    <td style={S.td}><span style={{ color: '#64748b', fontSize: 12 }}>{u.created}</span></td>
                    <td style={S.td}>
                      <button onClick={() => toggleStatus(u.id)}
                        style={S.btn(u.status === 'active' ? 'danger' : 'success')}>
                        {u.status === 'active'
                          ? <><Icon name="x" size={13} />Deactivate</>
                          : <><Icon name="check" size={13} />Activate</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Logs tab ── */}
      {tab === 'logs' && (
        <div style={S.card}>
          <div style={{ overflowX: 'auto' }}>
            <table style={S.table}>
              <thead>
                <tr>{['User', 'Action', 'File', 'Platform', 'Time'].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {ACTIVITY_LOGS.map(l => (
                  <tr key={l.id}>
                    <td style={S.td}><div style={{ fontWeight: 600 }}>{l.user}</div></td>
                    <td style={S.td}>
                      <span style={S.badge(
                        l.action === 'Deleted'    ? '#ef4444' :
                        l.action === 'Uploaded'   ? '#10b981' : '#818cf8'
                      )}>{l.action}</span>
                    </td>
                    <td style={S.td}><span style={{ color: '#94a3b8', fontSize: 12.5 }}>{l.file}</span></td>
                    <td style={S.td}><span style={{ color: '#64748b', fontSize: 12 }}>{l.platform}</span></td>
                    <td style={S.td}><span style={{ color: '#64748b', fontSize: 12 }}>{l.time}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Stats tab ── */}
      {tab === 'stats' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={S.card}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>File Distribution by Source</div>
            {[
              { label: 'Local',        count: LOCAL_FILES.length,    color: '#10b981' },
              { label: 'Google Drive', count: GDRIVE_FILES.length,   color: '#ea4335' },
              { label: 'OneDrive',     count: ONEDRIVE_FILES.length, color: '#0078d4' },
            ].map(s => {
              const pct = Math.round(s.count / totalFiles * 100)
              return (
                <div key={s.label} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                    <span>{s.label}</span>
                    <span style={{ color: s.color, fontWeight: 600 }}>{s.count} files ({pct}%)</span>
                  </div>
                  <div style={S.progress}><div style={S.progressBar(pct, s.color)} /></div>
                </div>
              )
            })}
          </div>

          <div style={S.card}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Activity Summary</div>
            {[
              { label: 'Uploads',    count: 2, color: '#10b981' },
              { label: 'Downloads',  count: 1, color: '#818cf8' },
              { label: 'Transfers',  count: 1, color: '#f59e0b' },
              { label: 'Deletions',  count: 1, color: '#ef4444' },
              { label: 'Logins',     count: 1, color: '#64748b' },
              { label: 'Renames',    count: 1, color: '#0078d4' },
            ].map(a => (
              <div key={a.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(99,102,241,0.07)' }}>
                <span style={{ fontSize: 13 }}>{a.label}</span>
                <span style={S.badge(a.color)}>{a.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Reports tab ── */}
      {tab === 'reports' && (
        <div style={S.card}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Generate Reports</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 14 }}>
            {[
              'User Activity Report',
              'Cloud Integration Report',
              'File Transfer Report',
              'Security Audit Report',
              'Storage Usage Report',
            ].map(r => (
              <div key={r} style={{ border: '1px solid rgba(99,102,241,0.15)', borderRadius: 12, padding: 20 }}>
                <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{r}</div>
                <div style={{ color: '#64748b', fontSize: 12, marginBottom: 14 }}>
                  Generated: {new Date().toLocaleDateString()}
                </div>
                <button style={{ ...S.btn('primary'), fontSize: 12 }}>
                  <Icon name="download" size={13} />Download PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
