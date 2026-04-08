import { useState, useEffect, useRef } from 'react'
import Icon, { fileIconName } from './Icon'
import { S, getFileColor, sourceColor } from '../styles/styles'

export default function FileRow({ file, onPreview, onDelete, onTransfer, onRename }) {
  const [hover, setHover] = useState(false)

  return (
    <div
      style={{ ...S.fileRow, background: hover ? 'rgba(129,140,248,0.07)' : 'transparent' }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* File icon */}
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: `${getFileColor(file.type)}15`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={fileIconName(file.type)} size={18} color={getFileColor(file.type)} />
      </div>

      {/* Name + meta */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {file.name}
        </div>
        <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
          {file.size} · {file.modified}
        </div>
      </div>

      {/* Source badge */}
      <span style={S.tag(sourceColor(file.source))}>{file.source}</span>

      {/* Action buttons — show on hover */}
      {hover && (
        <div style={{ display: 'flex', gap: 4, marginLeft: 8 }}>
          <button onClick={() => onPreview(file)} style={{ ...S.btn('ghost'), padding: '5px 8px' }} title="Preview">
            <Icon name="eye" size={14} />
          </button>
          {onTransfer && (
            <button onClick={() => onTransfer(file)} style={{ ...S.btn('ghost'), padding: '5px 8px' }} title="Transfer">
              <Icon name="transfer" size={14} />
            </button>
          )}
          {onRename && (
            <button onClick={() => onRename(file)} style={{ ...S.btn('ghost'), padding: '5px 8px' }} title="Rename">
              <Icon name="edit" size={14} />
            </button>
          )}
          <button onClick={() => onDelete(file)} style={{ ...S.btn('danger'), padding: '5px 8px' }} title="Delete">
            <Icon name="trash" size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
