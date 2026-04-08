// ─────────────────────────────────────────────────────────────────────────────
//  useLocalFiles — real local file system integration
//
//  Uses the browser File System Access API (Chrome / Edge 86+).
//  Falls back gracefully to a classic <input type="file"> picker for
//  browsers that don't support showDirectoryPicker (Firefox, Safari).
//
//  What it does:
//    • "Open Folder" → user picks a directory → we read all files inside it
//    • Files are read into File objects; previews use object URLs
//    • Delete removes from the in-memory list (can't delete from disk in browser)
//    • Rename renames in the in-memory list only
//    • Upload adds files selected via <input> into the list
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback, useRef } from 'react'

const SUPPORTED_API = typeof window !== 'undefined' && 'showDirectoryPicker' in window

function formatBytes(bytes) {
  if (!bytes) return '0 B'
  if (bytes < 1024)        return `${bytes} B`
  if (bytes < 1024 ** 2)   return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 ** 3)   return `${(bytes / 1024 ** 2).toFixed(1)} MB`
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`
}

function extToType(filename = '') {
  const ext = filename.split('.').pop()?.toLowerCase() || ''
  const map = {
    pdf: 'pdf', png: 'image', jpg: 'image', jpeg: 'image',
    gif: 'image', webp: 'image', svg: 'image',
    txt: 'txt', md: 'txt', log: 'txt', csv: 'txt',
    xlsx: 'xlsx', xls: 'xlsx', ods: 'xlsx',
    docx: 'docx', doc: 'docx', odt: 'docx',
    pptx: 'pptx', ppt: 'pptx', odp: 'pptx',
    zip: 'zip', rar: 'zip', gz: 'zip', tar: 'zip', '7z': 'zip',
    mp4: 'video', mov: 'video', avi: 'video', mkv: 'video',
    mp3: 'audio', wav: 'audio', flac: 'audio',
  }
  return map[ext] || 'file'
}

function fileToItem(file, index) {
  return {
    id:       `local_${index}_${file.name}`,
    name:     file.name,
    type:     extToType(file.name),
    size:     formatBytes(file.size),
    modified: file.lastModified
      ? new Date(file.lastModified).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    source:   'Local',
    content:  'Local file',
    fileRef:  file,            // keep the real File object for preview
    objectURL: null,           // created lazily on preview
  }
}

// Recursively read all files from a FileSystemDirectoryHandle
async function readDirectory(dirHandle, path = '') {
  const files = []
  for await (const [name, handle] of dirHandle.entries()) {
    if (handle.kind === 'file') {
      const file = await handle.getFile()
      files.push(file)
    } else if (handle.kind === 'directory') {
      // recurse one level deep (not infinite, keeps it manageable)
      if (path.split('/').length < 2) {
        const nested = await readDirectory(handle, `${path}/${name}`)
        files.push(...nested)
      }
    }
  }
  return files
}

export function useLocalFiles() {
  const [files,   setFiles]   = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [folderName, setFolderName] = useState(null)
  const inputRef  = useRef(null)   // fallback <input>

  // ── Open a folder (File System Access API) ────────────────────────────────
  const openFolder = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (SUPPORTED_API) {
        const dirHandle = await window.showDirectoryPicker({ mode: 'read' })
        setFolderName(dirHandle.name)
        const rawFiles = await readDirectory(dirHandle)
        setFiles(rawFiles.map(fileToItem))
      } else {
        // Fallback: trigger hidden <input type="file" webkitdirectory>
        inputRef.current?.click()
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError('Could not open folder: ' + err.message)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // ── Fallback input handler (Firefox / Safari) ─────────────────────────────
  const handleFallbackInput = useCallback((e) => {
    const rawFiles = Array.from(e.target.files || [])
    if (rawFiles.length === 0) return
    // Derive folder name from webkitRelativePath
    const folder = rawFiles[0]?.webkitRelativePath?.split('/')[0] || 'Local files'
    setFolderName(folder)
    setFiles(rawFiles.map(fileToItem))
    // reset so same folder can be re-picked
    e.target.value = ''
  }, [])

  // ── Add files via upload picker (any browser) ─────────────────────────────
  const addFiles = useCallback((rawFiles) => {
    const newItems = rawFiles.map((f, i) => fileToItem(f, Date.now() + i))
    setFiles(prev => [...newItems, ...prev])
  }, [])

  // ── Delete (in-memory only — can't delete from disk in browser) ───────────
  const deleteFile = useCallback((file) => {
    if (file.objectURL) URL.revokeObjectURL(file.objectURL)
    setFiles(prev => prev.filter(f => f.id !== file.id))
  }, [])

  // ── Rename (in-memory) ────────────────────────────────────────────────────
  const renameFile = useCallback((fileId, newName) => {
    setFiles(prev => prev.map(f =>
      f.id === fileId
        ? { ...f, name: newName, type: extToType(newName) }
        : f
    ))
  }, [])

  // ── Get a preview URL for a file ──────────────────────────────────────────
  const getPreviewURL = useCallback((file) => {
    if (!file.fileRef) return null
    if (file.objectURL) return file.objectURL
    const url = URL.createObjectURL(file.fileRef)
    // store it back so we reuse it
    setFiles(prev => prev.map(f => f.id === file.id ? { ...f, objectURL: url } : f))
    return url
  }, [])

  // ── Clear all ─────────────────────────────────────────────────────────────
  const clear = useCallback(() => {
    files.forEach(f => { if (f.objectURL) URL.revokeObjectURL(f.objectURL) })
    setFiles([])
    setFolderName(null)
    setError(null)
  }, [files])

  return {
    files, setFiles, loading, error, folderName,
    openFolder, addFiles, deleteFile, renameFile, getPreviewURL, clear,
    // expose ref + handler for the fallback hidden input
    fallbackInputRef: inputRef,
    handleFallbackInput,
    hasFolderAPI: SUPPORTED_API,
  }
}
