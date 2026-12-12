import { http } from './httpClient';

export const phaseAApi = {
  getTranscript: (mid) => http.get(`/meetings/${mid}/transcript`).then((r) => r.data),
  saveTranscript: (mid, language, segments) => http.put(`/meetings/${mid}/transcript`, { language, segments }).then((r) => r.data),
  transcribe: (mid, provider = 'sarvam', numSpeakers = null) => http.post(`/meetings/${mid}/transcribe`, null, { params: numSpeakers ? { num_speakers: numSpeakers } : {}, timeout: 120000 }).then((r) => r.data),
  listVoiceProfiles: () => http.get('/voice-profiles').then((r) => r.data),
  createVoiceProfile: (formData) => http.post('/voice-profiles', formData, { headers: { 'Content-Type': undefined } }).then((r) => r.data),
  addVoiceSample: (pid, formData) => http.post(`/voice-profiles/${pid}/samples`, formData, { headers: { 'Content-Type': undefined } }).then((r) => r.data),
  deleteVoiceProfile: (pid) => http.delete(`/voice-profiles/${pid}`).then((r) => r.data),
  enrollMeetingSpeaker: (mid, spkId, formData) => http.post(`/meetings/${mid}/speakers/${spkId}/enroll`, formData, { headers: { 'Content-Type': undefined } }).then((r) => r.data),
  reviewTranscript: (mid) => http.post(`/meetings/${mid}/transcript/review`).then((r) => r.data),

  getSpeakers: (mid) => http.get(`/meetings/${mid}/speakers`).then((r) => r.data),
  saveSpeakers: (mid, mappings) => http.put(`/meetings/${mid}/speakers`, { mappings }).then((r) => r.data),

  getAIAnalysis: (mid) => http.get(`/meetings/${mid}/ai-analysis`).then((r) => r.data),
  saveAIAnalysis: (mid, data, edited = false) => http.put(`/meetings/${mid}/ai-analysis`, { data, edited }).then((r) => r.data),
  analyze: (mid) => http.post(`/meetings/${mid}/analyze`).then((r) => r.data),
  getAnalysisStatus: (mid) => http.get(`/meetings/${mid}/analysis-status`).then((r) => r.data),
  suggestCase: (mid) => http.post(`/meetings/${mid}/suggest-case`).then((r) => r.data),

  getNotes: (mid) => http.get(`/meetings/${mid}/notes`).then((r) => r.data),
  saveNotes: (mid, sections, status = 'Pending Review', isAiDraft = true, version = null) =>
    http.put(`/meetings/${mid}/notes`, { sections, status, is_ai_draft: isAiDraft, ...(version !== null ? { version } : {}) }).then((r) => r.data),

  approveNotes: (mid, action, comment = '') => http.post(`/meetings/${mid}/approval`, { action, comment }).then((r) => r.data),
  getApprovalHistory: (mid) => http.get(`/meetings/${mid}/approval-history`).then((r) => r.data),

  listActionItems: () => http.get('/action-items').then((r) => r.data),
  createActionItem: (payload) => http.post('/action-items', payload).then((r) => r.data),
  updateActionItem: (aid, patch) => http.patch(`/action-items/${aid}`, patch).then((r) => r.data),
  deleteActionItem: (aid) => http.delete(`/action-items/${aid}`),

  getSettings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (data) => http.put('/settings', { data }).then((r) => r.data),

  quickRecordProcess: (formData) =>
    http.post('/quick-record/process', formData, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 180000 }).then((r) => r.data),
  quickRecordSave: (mid, payload) => http.post(`/quick-record/${mid}/save`, payload).then((r) => r.data),
};
