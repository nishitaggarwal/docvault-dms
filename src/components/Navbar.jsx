import Icon from './Icon'
import { S } from '../styles/styles'

export default function Navbar({ user, onLogout }) {
  return (
    <nav style={S.navbar}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 18, letterSpacing: '-0.5px' }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'linear-gradient(135deg,#6366f1,#818cf8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name="folder" size={16} color="#fff" />
        </div>
        Doc<span style={{ color: '#818cf8' }}>Vault</span>
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <span style={{ fontSize: 12.5, color: '#64748b' }}>
          {user.role === 'admin' ? '🛡 Admin' : '👤 User'}
        </span>
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'linear-gradient(135deg,#818cf8,#6366f1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: 13,
        }}>
          {user.name.charAt(0)}
        </div>
        <button onClick={onLogout} style={{ ...S.btn('ghost'), padding: '6px 10px', fontSize: 12 }}>
          <Icon name="logout" size={15} />Logout
        </button>
      </div>
    </nav>
  )
}
