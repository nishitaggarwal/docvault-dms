import { useState } from 'react'
import Icon from '../components/Icon'
import FileRow from '../components/FileRow'
import PreviewModal from '../components/PreviewModal'
import { S } from '../styles/styles'

const FILE_TYPES   = ['all', 'pdf', 'image', 'txt', 'docx', 'xlsx', 'pptx', 'zip']
const FILE_SOURCES = ['all', 'Local', 'Google Drive', 'OneDrive']

export default function SearchPage({ allFiles }) {
  const [query,        setQuery]        = useState('')
  const [typeFilter,   setTypeFilter]   = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [preview,      setPreview]      = useState(null)

  const results = allFiles.filter(f => {
    const matchName   = f.name.toLowerCase().includes(query.toLowerCase())
    const matchType   = typeFilter   === 'all' || f.type   === typeFilter
    const matchSource = sourceFilter === 'all' || f.source === sourceFilter
    return matchName && matchType && matchSource
  })

  return (
    <div>
      <div style={S.pageTitle}>Search & Filter</div>
      <div style={S.pageSubtitle}>Search across all your storage platforms</div>

      {/* Search bar + filters */}
      <div style={{ ...S.card, marginBottom: 20 }}>
        <div style={{ position: 'relative', marginBottom: 14 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}>
            <Icon name="search" size={18} color="#64748b" />
          </span>
          <input
            style={{ ...S.input, paddingLeft: 44, fontSize: 15 }}
            placeholder="Search all files…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: 11, color: '#64748b', display: 'block', marginBottom: 5 }}>File Type</label>
            <select style={{ ...S.input, width: 'auto' }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              {FILE_TYPES.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.toUpperCase()}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 11, color: '#64748b', display: 'block', marginBottom: 5 }}>Source</label>
            <select style={{ ...S.input, width: 'auto' }} value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}>
              {FILE_SOURCES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Sources' : s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div style={{ color: '#64748b', fontSize: 13, marginBottom: 12 }}>
        {results.length} result{results.length !== 1 ? 's' : ''} found
      </div>

      <div style={S.card}>
        {results.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 50, color: '#475569' }}>
            <Icon name="search" size={36} color="#334155" />
            <div style={{ marginTop: 12 }}>No files match your search</div>
          </div>
        ) : (
          results.map(f => (
            <FileRow
              key={f.id} file={f}
              onPreview={setPreview}
              onDelete={() => {}}
            />
          ))
        )}
      </div>

      <PreviewModal file={preview} onClose={() => setPreview(null)} />
    </div>
  )
}
