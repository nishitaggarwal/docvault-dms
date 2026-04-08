import { useState, useRef } from 'react'
import Icon from '../components/Icon'
import FileRow from '../components/FileRow'
import PreviewModal from '../components/PreviewModal'
import TransferModal from '../components/TransferModal'
import { S } from '../styles/styles'

export default function FileExplorer({
  files, setFiles, title, source, icon, color,
  connected, onConnect, onDisconnect,
  // real-integration props (cloud + local)
  onRefresh, onDeleteFile, loading, error,
  isReal,
  // local-specific
  onOpenFolder, onAddFiles, onRenameFile,
  folderName, hasFolderAPI,
  fallbackInputRef, handleFallbackInput,
}) {
  const [preview,    setPreview]    = useState(null)
  const [transfer,   setTransfer]   = useState(null)
  const [search,     setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [renameFile, setRenameFile] = useState(null)
  const [newName,    setNewName]    = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const uploadInputRef = useRef(null)

  const filtered = files.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase())
    const matchType   = typeFilter === 'all' || f.type === typeFilter
    return matchSearch && matchType
  })

  const types = ['all', ...new Set(files.map(f => f.type))]

  // ── Delete: use real API handler if provided, else filter state ───────────
  const handleDelete = (file) => {
    if (!window.confirm(`Delete "${file.name}"?`)) return
    if (onDeleteFile) {
      onDeleteFile(file)           // calls Drive API or removes local
    } else {
      setFiles(prev => prev.filter(f => f.id !== file.id))
    }
  }

  // ── Rename ────────────────────────────────────────────────────────────────
  const handleRename = (file) => { setRenameFile(file); setNewName(file.name) }
  const confirmRename = () => {
    if (!newName.trim()) return
    if (onRenameFile) {
      onRenameFile(renameFile.id, newName.trim())   // local hook
    } else {
      setFiles(prev => prev.map(f =>
        f.id === renameFile.id ? { ...f, name: newName.trim() } : f
      ))
    }
    setRenameFile(null)
  }

  // ── Upload: real file input for cloud, or add-files for local ─────────────
  const handleUploadClick = () => {
    if (source === 'Local') {
      uploadInputRef.current?.click()
    } else {
      setShowUpload(true)
    }
  }

  const handleLocalFileInput = (e) => {
    const picked = Array.from(e.target.files || [])
    if (!picked.length) return
    if (onAddFiles) {
      onAddFiles(picked)
    } else {
      // fallback: add to state with minimal metadata
      const items = picked.map((f, i) => ({
        id:       `local_${Date.now()}_${i}`,
        name:     f.name,
        type:     f.name.split('.').pop()?.toLowerCase() || 'file',
        size:     f.size < 1024 ? `${f.size} B` : `${(f.size/1024).toFixed(1)} KB`,
        modified: new Date().toISOString().slice(0, 10),
        source:   'Local',
        content:  'Uploaded file',
        fileRef:  f,
      }))
      setFiles(prev => [...items, ...prev])
    }
    e.target.value = ''
  }

  // Cloud upload: simulate adding a placeholder (real upload would need multipart POST)
  const handleCloudUpload = () => {
    const fake = {
      id:       `${source[0].toLowerCase()}${Date.now()}`,
      name:     `uploaded_${Date.now()}.pdf`,
      type:     'pdf', size: '—',
      modified: new Date().toISOString().slice(0, 10),
      source,   content: 'Uploaded file',
    }
    setFiles(prev => [fake, ...prev])
    setShowUpload(false)
  }

  // ── Not connected state ───────────────────────────────────────────────────
  if (!connected) return (
    <div>
      <div style={S.pageTitle}>{title}</div>
      {/* Fallback input for local folder (Firefox/Safari) */}
      {source === 'Local' && fallbackInputRef && (
        <input
          ref={fallbackInputRef}
          type="file"
          webkitdirectory=""
          multiple
          style={{ display: 'none' }}
          onChange={handleFallbackInput}
        />
      )}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 20 }}>
        <div style={{ width: 80, height: 80, borderRadius: 20, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={36} color={color} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 8 }}>
            {source === 'Local' ? 'Open a Local Folder' : `Connect ${title}`}
          </div>
          <div style={{ color: '#64748b', fontSize: 14, maxWidth: 340 }}>
            {source === 'Local'
              ? 'Pick a folder from your device. Files are read directly in the browser — nothing is uploaded to any server.'
              : 'Authenticate with OAuth 2.0 to access your files'
            }
          </div>
        </div>
        <button
          style={{ ...S.btn('primary'), padding: '12px 28px', fontSize: 14 }}
          onClick={onConnect}
          disabled={loading}
        >
          <Icon name={source === 'Local' ? 'folder' : 'link'} size={15} />
          {loading ? 'Opening…' : source === 'Local' ? 'Open Folder' : `Connect ${title}`}
        </button>
        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '10px 16px', fontSize: 13, color: '#ef4444', maxWidth: 400, textAlign: 'center' }}>
            {error}
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div>
      {/* Hidden inputs */}
      <input ref={uploadInputRef} type="file" multiple style={{ display: 'none' }} onChange={handleLocalFileInput} />
      {source === 'Local' && fallbackInputRef && (
        <input ref={fallbackInputRef} type="file" webkitdirectory="" multiple style={{ display: 'none' }} onChange={handleFallbackInput} />
      )}

      {/* Page header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <div style={S.pageTitle}>{title}</div>
          <div style={S.pageSubtitle}>
            {folderName ? `📁 ${folderName} · ` : ''}
            {loading ? 'Loading…' : `${files.length} file${files.length !== 1 ? 's' : ''}`}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {/* Open new folder (local only) */}
          {source === 'Local' && onConnect && (
            <button style={S.btn('ghost')} onClick={onConnect} disabled={loading}>
              <Icon name="folder" size={14} />Change Folder
            </button>
          )}
          <button style={S.btn('ghost')} onClick={handleUploadClick} disabled={loading}>
            <Icon name="upload" size={14} />
            {source === 'Local' ? 'Add Files' : 'Upload'}
          </button>
          {onRefresh && (
            <button style={S.btn('ghost')} onClick={onRefresh} disabled={loading}>
              <Icon name="refresh" size={14} />{loading ? 'Refreshing…' : 'Refresh'}
            </button>
          )}
          {onDisconnect && source !== 'Local' && (
            <button style={S.btn('danger')} onClick={onDisconnect}>
              <Icon name="x" size={14} />Disconnect
            </button>
          )}
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '10px 16px', fontSize: 13, color: '#ef4444', marginBottom: 16 }}>
          ⚠ {error}
        </div>
      )}

      {/* Loading spinner */}
      {loading && files.length === 0 && (
        <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
          <div style={{ fontSize: 14 }}>Loading files…</div>
        </div>
      )}

      {/* Search + filter */}
      {!loading || files.length > 0 ? (
        <>
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                <Icon name="search" size={15} color="#64748b" />
              </span>
              <input style={{ ...S.input, paddingLeft: 38 }} placeholder="Search files…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select style={{ ...S.input, width: 'auto' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              {types.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.toUpperCase()}</option>)}
            </select>
          </div>

          {/* File list */}
          <div style={S.card}>
            {filtered.length === 0
              ? (
                <div style={{ textAlign: 'center', padding: 40, color: '#475569' }}>
                  {files.length === 0
                    ? source === 'Local'
                      ? 'No files in this folder. Try "Add Files" to add some.'
                      : 'No files found in this account.'
                    : 'No files match your search.'
                  }
                </div>
              )
              : filtered.map(f => (
                <FileRow
                  key={f.id}
                  file={f}
                  onPreview={setPreview}
                  onDelete={handleDelete}
                  onTransfer={source !== 'Local' ? setTransfer : null}
                  onRename={handleRename}
                />
              ))
            }
          </div>
        </>
      ) : null}

      {/* Cloud Upload modal */}
      {showUpload && (
        <div style={S.modal} onClick={() => setShowUpload(false)}>
          <div style={S.modalBox} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
              <div style={{ fontWeight: 700, fontSize: 17 }}>Upload to {title}</div>
              <button style={{ ...S.btn('ghost'), padding: '6px' }} onClick={() => setShowUpload(false)}>
                <Icon name="x" size={16} />
              </button>
            </div>
            <div style={{ border: '2px dashed rgba(99,102,241,0.3)', borderRadius: 14, padding: 40, textAlign: 'center', marginBottom: 20 }}>
              <Icon name="upload" size={36} color="#818cf8" />
              <div style={{ marginTop: 12, fontWeight: 600 }}>Drop files here</div>
              <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>or click to browse</div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button style={S.btn('ghost')} onClick={() => setShowUpload(false)}>Cancel</button>
              <button style={S.btn('primary')} onClick={handleCloudUpload}>
                <Icon name="upload" size={14} />Upload File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename modal */}
      {renameFile && (
        <div style={S.modal} onClick={() => setRenameFile(null)}>
          <div style={{ ...S.modalBox, maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 16 }}>Rename File</div>
            <input
              style={{ ...S.input, marginBottom: 16 }}
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && confirmRename()}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button style={S.btn('ghost')} onClick={() => setRenameFile(null)}>Cancel</button>
              <button style={S.btn('primary')} onClick={confirmRename}>Rename</button>
            </div>
          </div>
        </div>
      )}

      <PreviewModal  file={preview}  onClose={() => setPreview(null)} />
      <TransferModal file={transfer} onClose={() => setTransfer(null)} />
    </div>
  )
}
