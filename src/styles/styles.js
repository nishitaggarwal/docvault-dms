// ─────────────────────────────────────────────
//  DocVault Design Tokens & Style Helpers
// ─────────────────────────────────────────────

export const colors = {
  bg:        '#0a0f1e',
  surface:   'rgba(15,23,42,0.7)',
  border:    'rgba(99,102,241,0.15)',
  primary:   '#6366f1',
  primaryLt: '#818cf8',
  text:      '#e2e8f0',
  muted:     '#64748b',
  subtle:    '#94a3b8',
  gdrive:    '#ea4335',
  onedrive:  '#0078d4',
  local:     '#10b981',
  danger:    '#ef4444',
  success:   '#10b981',
  warning:   '#f59e0b',
}

export const fileColors = {
  pdf:   '#ef4444',
  image: '#8b5cf6',
  png:   '#8b5cf6',
  jpg:   '#8b5cf6',
  jpeg:  '#8b5cf6',
  txt:   '#6b7280',
  zip:   '#f59e0b',
  xlsx:  '#10b981',
  docx:  '#3b82f6',
  pptx:  '#f97316',
  default: '#64748b',
}

export const getFileColor = (type) => fileColors[type] || fileColors.default

export const sourceColor = (source) => {
  if (source === 'Local')        return colors.local
  if (source === 'Google Drive') return colors.gdrive
  if (source === 'OneDrive')     return colors.onedrive
  return colors.muted
}

export const S = {
  app: {
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    background: colors.bg,
    minHeight: '100vh',
    color: colors.text,
    display: 'flex',
    flexDirection: 'column',
  },

  navbar: {
    background: 'rgba(15,23,42,0.95)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(99,102,241,0.2)',
    padding: '0 28px',
    height: 60,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },

  layout: { display: 'flex', flex: 1, overflow: 'hidden' },

  sidebar: {
    width: 230,
    background: 'rgba(15,23,42,0.6)',
    borderRight: '1px solid rgba(99,102,241,0.12)',
    padding: '20px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },

  sideLabel: {
    fontSize: 10,
    fontWeight: 600,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    padding: '12px 12px 6px',
  },

  sideItem: (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 14px',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 13.5,
    fontWeight: active ? 600 : 400,
    color: active ? colors.primaryLt : colors.subtle,
    background: active ? 'rgba(129,140,248,0.12)' : 'transparent',
    transition: 'all 0.15s',
    border: active ? '1px solid rgba(129,140,248,0.2)' : '1px solid transparent',
  }),

  main: { flex: 1, overflow: 'auto', padding: '28px 32px' },

  pageTitle: { fontSize: 22, fontWeight: 700, marginBottom: 6, letterSpacing: '-0.5px' },
  pageSubtitle: { color: colors.muted, fontSize: 13.5, marginBottom: 24 },

  card: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
    padding: 24,
    backdropFilter: 'blur(10px)',
  },

  statCard: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
    borderRadius: 14,
    padding: '20px 22px',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },

  statIcon: (c) => ({
    width: 46,
    height: 46,
    borderRadius: 12,
    background: `${c}20`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  }),

  statVal: { fontSize: 26, fontWeight: 800, lineHeight: 1 },
  statLabel: { fontSize: 12, color: colors.muted, marginTop: 3 },

  btn: (variant = 'primary') => {
    const v = {
      primary: { background: 'linear-gradient(135deg,#6366f1,#818cf8)', color: '#fff', border: 'none' },
      ghost:   { background: 'transparent', color: colors.subtle, border: '1px solid rgba(99,102,241,0.2)' },
      danger:  { background: 'rgba(239,68,68,0.1)', color: colors.danger, border: '1px solid rgba(239,68,68,0.2)' },
      success: { background: 'rgba(16,185,129,0.1)', color: colors.success, border: '1px solid rgba(16,185,129,0.2)' },
    }
    return {
      ...v[variant],
      padding: '7px 14px',
      borderRadius: 9,
      fontSize: 12.5,
      fontWeight: 600,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      whiteSpace: 'nowrap',
    }
  },

  input: {
    background: 'rgba(15,23,42,0.8)',
    border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: 10,
    padding: '9px 14px',
    fontSize: 13.5,
    color: colors.text,
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },

  badge: (c) => ({
    background: `${c}20`,
    color: c,
    border: `1px solid ${c}40`,
    borderRadius: 6,
    padding: '2px 8px',
    fontSize: 11,
    fontWeight: 600,
  }),

  tag: (c) => ({
    background: `${c}15`,
    color: c,
    borderRadius: 6,
    padding: '3px 9px',
    fontSize: 11.5,
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
  }),

  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left',
    padding: '10px 14px',
    fontSize: 11,
    fontWeight: 600,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    borderBottom: '1px solid rgba(99,102,241,0.1)',
  },
  td: {
    padding: '12px 14px',
    fontSize: 13,
    borderBottom: '1px solid rgba(99,102,241,0.06)',
    verticalAlign: 'middle',
  },

  fileRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '12px 16px',
    borderRadius: 12,
    cursor: 'pointer',
    marginBottom: 4,
  },

  modal: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.75)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(4px)',
  },

  modalBox: {
    background: '#0f172a',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: 20,
    padding: 32,
    width: 'min(520px,90vw)',
    maxHeight: '85vh',
    overflow: 'auto',
  },

  progress: { height: 8, borderRadius: 4, background: 'rgba(99,102,241,0.15)', overflow: 'hidden' },
  progressBar: (pct, c = '#818cf8') => ({
    height: '100%',
    width: `${pct}%`,
    background: `linear-gradient(90deg,${c},${c}cc)`,
    borderRadius: 4,
    transition: 'width 0.5s ease',
  }),

  divider: { border: 'none', borderTop: '1px solid rgba(99,102,241,0.1)', margin: '16px 0' },
}
