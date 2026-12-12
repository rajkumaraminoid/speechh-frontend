import { getState, setState } from '../context/store';
import { meetingService } from './meetingService';
import { activityService } from './activityService';
import { generateNotes, tasksFromAnalysis } from '../data/generators';
import { uid } from '../utils/format';
import { API_MODE } from './api/httpClient';
import { phaseAApi } from './api/phaseAApi';
import { actionItemService } from './actionItemService';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const setProc = (id, v) => setState((s) => ({ processing: { ...s.processing, [id]: v } }));
const addHistory = (n, action, by, comment = '') => [...(n.history || []), { id: uid('h'), at: new Date().toISOString(), action, by, comment }];

export const notesService = {
  get: (mid) => getState().notes[mid],

  /** SIMULATED note generation. Always creates an UNAPPROVED AI draft ("Pending Review"). */
  async generate(mid, { createTasks = true } = {}) {
    const st = getState();
    const m = meetingService.get(mid);
    const analysis = st.analyses[mid];
    if (!m || !analysis) return null;
    setProc(mid, { stage: 'Generating case notes (demo)', progress: 50 });
    await wait(700);
    const existing = st.notes[mid];
    const note = generateNotes(m, st.clients.find((c) => c.id === m.clientId), st.cases.find((c) => c.id === m.caseId), analysis, existing);
    if (existing) note.history = [...existing.history, ...note.history.map((h) => ({ ...h, action: 'Regenerated (demo)' }))];
    if (API_MODE) {
      const saved = await phaseAApi.saveNotes(mid, note.sections, 'Pending Review', true, existing?.version ?? null);
      note.status = saved.status;
      note.isAiDraft = saved.isAiDraft;
      note.version = saved.version;
    }
    setState((s) => ({ notes: { ...s.notes, [mid]: note } }));
    if (createTasks && !getState().tasks.some((t) => t.meetingId === mid)) {
      const generated = tasksFromAnalysis(m, analysis);
      if (API_MODE) {
        for (const t of generated) await actionItemService.create(t);
      } else {
        setState((s) => ({ tasks: [...generated, ...s.tasks] }));
      }
    }
    setProc(mid, null);
    activityService.log(`AI notes generated (demo): ${m.title}`, 'notes');
    activityService.notify(`Notes awaiting review: ${m.title}`, '/approval');
    return note;
  },

  updateSection(mid, key, value) {
    setState((s) => ({ notes: { ...s.notes, [mid]: { ...s.notes[mid], sections: { ...s.notes[mid].sections, [key]: value } } } }));
  },
  async saveDraft(mid, sections) {
    const st = getState();
    const n = st.notes[mid];
    if (API_MODE) {
      const saved = await phaseAApi.saveNotes(mid, sections || n.sections, 'Pending Review', true, n.version ?? null);
      const history = await phaseAApi.getApprovalHistory(mid);
      setState((s) => ({ notes: { ...s.notes, [mid]: { ...n, sections: saved.sections, status: saved.status, isAiDraft: saved.isAiDraft, version: saved.version, history } } }));
      activityService.log(`Notes draft saved: ${meetingService.get(mid)?.title}`, 'notes');
      return;
    }
    setState((s) => {
      const cur = s.notes[mid];
      const wasApproved = cur.status === 'Approved';
      return { notes: { ...s.notes, [mid]: { ...cur, sections: sections || cur.sections, status: wasApproved ? 'Pending Review' : cur.status, history: addHistory(cur, wasApproved ? 'Edited after approval – returned to review' : 'Draft saved', s.settings.profile.name) } } };
    });
    activityService.log(`Notes draft saved: ${meetingService.get(mid)?.title}`, 'notes');
  },
  async decide(mid, decision, comment = '') {
    const by = getState().settings.profile.name;
    const status = decision === 'approve' ? 'Approved' : 'Rejected';
    if (API_MODE) {
      const saved = await phaseAApi.approveNotes(mid, status, comment);
      const history = await phaseAApi.getApprovalHistory(mid);
      const reviewer = history[0]?.reviewerName || by;
      setState((s) => {
        const n = s.notes[mid];
        return { notes: { ...s.notes, [mid]: { ...n, status: saved.status, isAiDraft: saved.isAiDraft, version: saved.version, reviewer, history } } };
      });
      activityService.log(`Notes ${saved.status.toLowerCase()}: ${meetingService.get(mid)?.title}`, 'approval');
      return;
    }
    setState((s) => {
      const n = s.notes[mid];
      return { notes: { ...s.notes, [mid]: { ...n, status, isAiDraft: decision === 'approve' ? false : n.isAiDraft, reviewer: by, history: addHistory(n, status, by, comment) } } };
    });
    activityService.log(`Notes ${status.toLowerCase()}: ${meetingService.get(mid)?.title}`, 'approval');
  },
  async requestRegeneration(mid, comment = '') {
    const by = getState().settings.profile.name;
    if (API_MODE) {
      const saved = await phaseAApi.approveNotes(mid, 'Regenerated', comment);
      const history = await phaseAApi.getApprovalHistory(mid);
      setState((s) => {
        const n = s.notes[mid];
        return { notes: { ...s.notes, [mid]: { ...n, status: saved.status, isAiDraft: saved.isAiDraft, version: saved.version, history } } };
      });
      return;
    }
    setState((s) => { const n = s.notes[mid]; return { notes: { ...s.notes, [mid]: { ...n, status: 'Pending Review', history: addHistory(n, 'Regeneration requested', by, comment) } } }; });
  },
};
