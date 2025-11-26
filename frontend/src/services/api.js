const API_BASE = '/api'; 

export const api = {
  // Dashboard
  getDashboardStats: () => fetch(`${API_BASE}/dashboard/stats`).then(res => res.json()),
  getRecentUploads: () => fetch(`${API_BASE}/dashboard/recent-uploads`).then(res => res.json()),

  // 3D Models
  getModels: () => fetch(`${API_BASE}/models`).then(res => res.json()),
  getModelAnalysis: (filename) => fetch(`${API_BASE}/models/${filename}`).then(res => res.json()),

  // Documents
  getDocuments: () => fetch(`${API_BASE}/documents`).then(res => res.json()),
  getDocumentAnalysis: (filename) => fetch(`${API_BASE}/documents/${filename}`).then(res => res.json()),

  // Upload
  upload3D: (formData) => fetch(`${API_BASE}/upload3d`, {
    method: 'POST',
    body: formData,
  }).then(res => res.json()),

  uploadDocument: (formData) => fetch(`${API_BASE}/uploaddocs`, {
    method: 'POST',
    body: formData,
  }).then(res => res.json()),

  // Comparison
  compareFiles: (files) => fetch(`${API_BASE}/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ files }),
  }).then(res => res.json()),
};