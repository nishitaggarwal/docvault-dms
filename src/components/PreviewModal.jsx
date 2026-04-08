import Icon, { fileIconName } from './Icon'
import { S, getFileColor, sourceColor } from '../styles/styles'

export default function PreviewModal({ file, onClose }) {
  if (!file) return null

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.modalBox} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              background: `${getFileColor(file.type)}15`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Icon name={fileIconName(file.type)} size={20} color={getFileColor(file.type)} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{file.name}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>{file.size} · {file.source}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ ...S.btn('ghost'), padding: '6px' }}>
            <Icon name="x" size={16} />
          </button>
        </div>

        <hr style={S.divider} />

        {/* Preview area */}
        <div style={{
          background: 'rgba(99,102,241,0.05)',
          border: '1px solid rgba(99,102,241,0.1)',
          borderRadius: 12, padding: 24, minHeight: 180,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 12, marginBottom: 20,
        }}>
          {file.type === 'image' ? (
            <>
              <div style={{
                width: 120, height: 90, borderRadius: 10,
                background: 'linear-gradient(135deg,#8b5cf620,#6366f120)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon name="image" size={40} color="#8b5cf6" />
              </div>
              <div style={{ color: '#64748b', fontSize: 13 }}>Image preview — {file.name}</div>
            </>
          ) : file.type === 'pdf' ? (
            <>
              <Icon name="pdf" size={48} color="#ef4444" />
              <div style={{ color: '#e2e8f0', fontSize: 13.5, textAlign: 'center', lineHeight: 1.6 }}>
                PDF Preview<br />
                <span style={{ color: '#64748b', fontSize: 12 }}>This is a preview of {file.name}</span>
              </div>
            </>
          ) : file.type === 'txt' ? (
            <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#94a3b8', lineHeight: 1.7, width: '100%', textAlign: 'left' }}>
              {file.content || 'Sample text content…\nLine 2\nLine 3'}
            </div>
          ) : (
            <>
              <Icon name={fileIconName(file.type)} size={48} color={getFileColor(file.type)} />
              <div style={{ color: '#64748b', fontSize: 13 }}>Preview not available for this file type</div>
            </>
          )}
        </div>

        {/* Metadata grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            ['File Name', file.name],
            ['Type', file.type.toUpperCase()],
            ['Size', file.size],
            ['Modified', file.modified],
            ['Source', file.source],
          ].map(([k, v]) => (
            <div key={k} style={{ background: 'rgba(99,102,241,0.05)', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 3 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'flex-end' }}>
          <button style={S.btn('ghost')} onClick={onClose}>Close</button>
          <button style={S.btn('primary')}><Icon name="download" size={14} />Download</button>
        </div>
      </div>
    </div>
  )
}
