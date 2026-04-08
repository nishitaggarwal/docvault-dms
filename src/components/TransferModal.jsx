import { useState } from 'react'
import Icon, { fileIconName } from './Icon'
import { S, getFileColor } from '../styles/styles'

export default function TransferModal({ file, onClose }) {
  const destinations = ['Google Drive', 'OneDrive', 'Local'].filter(d => d !== file?.source)
  const [dest, setDest] = useState(destinations[0] || '')
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('idle') // idle | running | done | error

  if (!file) return null

  const start = () => {
    setStatus('running')
    setProgress(0)
    const iv = setInterval(() => {
      setProgress(p => {
        const next = p + Math.random() * 15
        if (next >= 100) {
          clearInterval(iv)
          setStatus('done')
          return 100
        }
        return next
      })
    }, 300)
  }

  const barColor = status === 'done' ? '#10b981' : status === 'error' ? '#ef4444' : '#818cf8'

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.modalBox} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 17 }}>Transfer File</div>
          <button onClick={onClose} style={{ ...S.btn('ghost'), padding: '6px' }}>
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Source → Dest */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <div style={{ flex: 1, background: 'rgba(99,102,241,0.08)', borderRadius: 10, padding: '12px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Source</div>
            <div style={{ fontWeight: 600 }}>{file.source}</div>
          </div>
          <Icon name="transfer" size={22} color="#818cf8" />
          <div style={{ flex: 1, background: 'rgba(99,102,241,0.08)', borderRadius: 10, padding: '12px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Destination</div>
            <select
              value={dest}
              onChange={e => setDest(e.target.value)}
              disabled={status !== 'idle'}
              style={{ ...S.input, padding: '4px 8px', width: 'auto', fontSize: 13, fontWeight: 600 }}
            >
              {destinations.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
        </div>

        {/* File info */}
        <div style={{
          background: 'rgba(99,102,241,0.05)', borderRadius: 10,
          padding: '12px 16px', marginBottom: 20,
          display: 'flex', gap: 12, alignItems: 'center',
        }}>
          <Icon name={fileIconName(file.type)} size={20} color={getFileColor(file.type)} />
          <div>
            <div style={{ fontWeight: 600, fontSize: 13.5 }}>{file.name}</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{file.size}</div>
          </div>
        </div>

        {/* Progress */}
        {status !== 'idle' && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
              <span>{status === 'done' ? 'Transfer complete!' : 'Transferring…'}</span>
              <span style={{ color: '#818cf8', fontWeight: 600 }}>{Math.min(100, Math.round(progress))}%</span>
            </div>
            <div style={S.progress}>
              <div style={S.progressBar(Math.min(100, progress), barColor)} />
            </div>
          </div>
        )}

        {/* Success message */}
        {status === 'done' && (
          <div style={{
            ...S.badge('#10b981'),
            display: 'flex', alignItems: 'center', gap: 6,
            marginBottom: 16, padding: '10px 14px', borderRadius: 10, fontSize: 13,
          }}>
            <Icon name="check" size={14} />
            File transferred successfully to {dest}
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button style={S.btn('ghost')} onClick={onClose}>Cancel</button>
          {status === 'idle' && (
            <button style={S.btn('primary')} onClick={start}>
              <Icon name="transfer" size={14} />Start Transfer
            </button>
          )}
          {status === 'done' && (
            <button style={S.btn('success')} onClick={onClose}>
              <Icon name="check" size={14} />Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
