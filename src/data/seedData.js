// ─────────────────────────────────────────────
//  Seed Data for DocVault DMS
// ─────────────────────────────────────────────

export const USERS_DB = [
  { id: 1, name: 'Nishit Aggarwal', email: 'nishit@juit.ac.in', role: 'admin', status: 'active',   created: '2026-01-10' },
  { id: 2, name: 'Nidhi Chawla',    email: 'nidhi@juit.ac.in',  role: 'user',  status: 'active',   created: '2026-01-15' },
  { id: 3, name: 'Nishant Dhiman',  email: 'nishant@juit.ac.in',role: 'user',  status: 'active',   created: '2026-01-20' },
  { id: 4, name: 'Priya Singh',     email: 'priya@gmail.com',    role: 'user',  status: 'inactive', created: '2026-02-01' },
  { id: 5, name: 'Rahul Verma',     email: 'rahul@gmail.com',    role: 'user',  status: 'active',   created: '2026-02-10' },
]

export const LOCAL_FILES = [
  { id: 'l1', name: 'Resume.pdf',        type: 'pdf',   size: '245 KB', modified: '2026-03-10', source: 'Local', content: 'PDF document' },
  { id: 'l2', name: 'Notes.txt',         type: 'txt',   size: '12 KB',  modified: '2026-03-15', source: 'Local', content: 'Meeting notes for Q1 review...' },
  { id: 'l3', name: 'Photo.jpg',         type: 'image', size: '1.2 MB', modified: '2026-03-18', source: 'Local', content: 'image' },
  { id: 'l4', name: 'Budget.xlsx',       type: 'xlsx',  size: '98 KB',  modified: '2026-03-20', source: 'Local', content: 'Spreadsheet' },
  { id: 'l5', name: 'Presentation.pptx', type: 'pptx',  size: '3.4 MB', modified: '2026-03-22', source: 'Local', content: 'Slides' },
  { id: 'l6', name: 'Report.docx',       type: 'docx',  size: '560 KB', modified: '2026-03-25', source: 'Local', content: 'Annual report document' },
]

export const GDRIVE_FILES = [
  { id: 'g1', name: 'Project Plan.pdf',  type: 'pdf',   size: '1.1 MB', modified: '2026-03-05', source: 'Google Drive', content: 'PDF document' },
  { id: 'g2', name: 'Design Assets.zip', type: 'zip',   size: '45 MB',  modified: '2026-03-08', source: 'Google Drive', content: 'Archive' },
  { id: 'g3', name: 'Team Photo.png',    type: 'image', size: '2.8 MB', modified: '2026-03-12', source: 'Google Drive', content: 'image' },
  { id: 'g4', name: 'Meeting Notes.txt', type: 'txt',   size: '8 KB',   modified: '2026-03-14', source: 'Google Drive', content: 'Q2 kickoff meeting notes...' },
  { id: 'g5', name: 'Invoice.pdf',       type: 'pdf',   size: '320 KB', modified: '2026-03-19', source: 'Google Drive', content: 'PDF document' },
]

export const ONEDRIVE_FILES = [
  { id: 'o1', name: 'Thesis Draft.docx',  type: 'docx',  size: '4.2 MB', modified: '2026-02-28', source: 'OneDrive', content: 'Thesis document' },
  { id: 'o2', name: 'Lab Results.xlsx',   type: 'xlsx',  size: '220 KB', modified: '2026-03-02', source: 'OneDrive', content: 'Spreadsheet' },
  { id: 'o3', name: 'Certificate.pdf',    type: 'pdf',   size: '180 KB', modified: '2026-03-07', source: 'OneDrive', content: 'PDF document' },
  { id: 'o4', name: 'Screenshot.png',     type: 'image', size: '890 KB', modified: '2026-03-11', source: 'OneDrive', content: 'image' },
  { id: 'o5', name: 'Summary.txt',        type: 'txt',   size: '5 KB',   modified: '2026-03-16', source: 'OneDrive', content: 'Project summary notes...' },
]

export const ACTIVITY_LOGS = [
  { id: 1, user: 'Nidhi Chawla',   action: 'Uploaded',    file: 'Resume.pdf',       platform: 'Google Drive', time: '2026-04-07 09:12' },
  { id: 2, user: 'Nishant Dhiman', action: 'Downloaded',  file: 'Project Plan.pdf', platform: 'Local',        time: '2026-04-07 09:45' },
  { id: 3, user: 'Rahul Verma',    action: 'Transferred', file: 'Invoice.pdf',      platform: 'OneDrive',     time: '2026-04-07 10:20' },
  { id: 4, user: 'Priya Singh',    action: 'Deleted',     file: 'old_notes.txt',    platform: 'OneDrive',     time: '2026-04-07 11:00' },
  { id: 5, user: 'Nidhi Chawla',   action: 'Previewed',   file: 'Team Photo.png',   platform: 'Google Drive', time: '2026-04-07 11:30' },
  { id: 6, user: 'Nishant Dhiman', action: 'Login',       file: '—',                platform: 'System',       time: '2026-04-07 12:00' },
  { id: 7, user: 'Rahul Verma',    action: 'Renamed',     file: 'Budget.xlsx',      platform: 'Local',        time: '2026-04-07 13:10' },
]
