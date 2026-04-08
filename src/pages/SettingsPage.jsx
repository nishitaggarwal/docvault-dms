import Icon from '../components/Icon'
import { S } from '../styles/styles'

export default function SettingsPage({ user, gDriveConnected, setGDriveConnected, oneDriveConnected, setOneDriveConnected }) {
  return (
    <div>
      <div style={S.pageTitle}>Settings</div>
      <div style={S.pageSubtitle}>Manage your account and integrations</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Account info */}
        <div style={S.card}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 18 }}>Account Information</div>
          {[
            ['Full Name', user.name],
            ['Email',     user.email],
            ['Role',      user.role],
            ['Status',    user.status],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(99,102,241,0.07)', fontSize: 13 }}>
              <span style={{ color: '#64748b' }}>{k}</span>
              <span style={{ fontWeight: 600 }}>{v}</span>
            </div>
          ))}
          <button style={{ ...S.btn('ghost'), marginTop: 16 }}>
            <Icon name="edit" size={14} />Edit Profile
          </button>
        </div>

        {/* Security */}
        <div style={S.card}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 18 }}>Security</div>
          <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16 }}>
            Manage your account security settings
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button style={S.btn('ghost')}><Icon name="shield" size={14} />Change Password</button>
            <button style={S.btn('ghost')}><Icon name="refresh" size={14} />Revoke All Sessions</button>
            <button style={S.btn('danger')}><Icon name="trash" size={14} />Delete Account</button>
          </div>
        </div>

        {/* Cloud integrations — full width */}
        <div style={{ ...S.card, gridColumn: '1 / -1' }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 18 }}>Cloud Integrations</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              { name: 'Google Drive', icon: 'drive',    color: '#ea4335', connected: gDriveConnected,  toggle: setGDriveConnected },
              { name: 'OneDrive',     icon: 'onedrive', color: '#0078d4', connected: oneDriveConnected, toggle: setOneDriveConnected },
            ].map(c => (
              <div key={c.name} style={{ border: '1px solid rgba(99,102,241,0.12)', borderRadius: 12, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 10, background: `${c.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={c.icon} size={20} color={c.color} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: c.connected ? '#10b981' : '#64748b' }}>
                      {c.connected ? 'Connected via OAuth 2.0' : 'Not connected'}
                    </div>
                  </div>
                </div>
                <button style={S.btn(c.connected ? 'danger' : 'primary')} onClick={() => c.toggle(!c.connected)}>
                  {c.connected
                    ? <><Icon name="x" size={13} />Disconnect</>
                    : <><Icon name="link" size={13} />Connect</>}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Preferences — full width */}
        <div style={{ ...S.card, gridColumn: '1 / -1' }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 18 }}>Preferences</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
            {[
              { label: 'Dark Mode',           desc: 'Use dark theme across the app',       checked: true  },
              { label: 'Email Notifications', desc: 'Receive alerts for file operations',   checked: false },
              { label: 'Auto Token Refresh',  desc: 'Refresh OAuth tokens automatically',   checked: true  },
              { label: 'Confirm Deletes',     desc: 'Ask for confirmation before deleting', checked: true  },
            ].map(p => (
              <div key={p.label} style={{ border: '1px solid rgba(99,102,241,0.12)', borderRadius: 10, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{p.label}</div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 3 }}>{p.desc}</div>
                </div>
                <div style={{ width: 36, height: 20, borderRadius: 10, background: p.checked ? 'linear-gradient(135deg,#6366f1,#818cf8)' : '#334155', position: 'relative', cursor: 'pointer', flexShrink: 0, marginTop: 2 }}>
                  <div style={{ position: 'absolute', top: 2, left: p.checked ? 18 : 2, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
