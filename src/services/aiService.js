import { getState, setState } from '../context/store';
import { meetingService } from './meetingService';
import { activityService } from './activityService';
import { generateAnalysis } from '../data/generators';
import { uid } from '../utils/format';
import { API_MODE } from './api/httpClient';
import { phaseAApi } from './api/phaseAApi';
import { notesService } from './notesService';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const setProc = (id, v) => setState((s) => ({ processing: { ...s.processing, [id]: v } }));

export const mapBackendAnalysis = (data = {}) => ({
  ...data,
  clientStatements: data.clientStatements ?? [...(data.claims || []), ...(data.admissions || [])],
  advocateDiscussion: data.advocateDiscussion ?? (data.arguments || []),
  keyFacts: data.keyFacts ?? (data.facts || []),
  clientConcerns: data.clientConcerns ?? (data.risks || []),
  legalTopics: data.legalTopics ?? [...(data.topics || []), ...(data.legalIssues || [])],
  importantDates: data.importantDates ?? (data.dates || []),
  documents: data.documents ?? [],
  names: data.names ?? [],
  financial: data.financial ?? (data.amounts || []),
  contradictions: data.contradictions ?? [],
  missing: data.missing ?? [],
  followUps: data.followUps ?? [...(data.followUp || []), ...(data.questions || [])],
  actions: data.actions ?? [...(data.actionItems || []), ...(data.nextSteps || [])],
});

export const aiService = {
  get: (mid) => getState().analyses[mid],
  /** SIMULATED analysis – derived from the scripted sample transcript. No LLM is called. */
  async simulate(mid) {
    const m = meetingService.get(mid);
    const segs = getState().transcripts[mid];
    if (!m || !segs?.length) return null;
    if (API_MODE) {
      setProc(mid, { stage: 'Running AI analysis (Gemini)', progress: 35 });
      try {
        await phaseAApi.analyze(mid);
        let st = await phaseAApi.getAnalysisStatus(mid);
        for (let i = 0; i < 45 && st.analysisStatus === 'Processing'; i++) {
          await wait(1500);
          st = await phaseAApi.getAnalysisStatus(mid);
        }
        if (st.analysisStatus === 'Failed') {
          meetingService.update(mid, { analysisStatus: 'Failed', analysisError: st.analysisError });
          throw new Error(st.analysisError || 'AI analysis failed.');
        }
        const res = await phaseAApi.getAIAnalysis(mid);
        const a = { ...mapBackendAnalysis(res.data), edited: res.edited, provider: res.provider, model: res.model, isAiDraft: true };
        setState((s) => ({ analyses: { ...s.analyses, [mid]: a } }));
        meetingService.update(mid, { analysisStatus: 'Completed', analysisError: '' });
        activityService.log(`AI analysis generated (${res.provider || 'AI'}): ${m.title}`, 'ai');
        await notesService.generate(mid).catch(() => {});
        return a;
      } finally {
        setProc(mid, null);
      }
    }
    meetingService.update(mid, { analysisStatus: 'Processing' });
    for (const p of [20, 55, 85, 100]) { setProc(mid, { stage: 'AI analysis (demo)', progress: p }); await wait(600); }
    const c = getState().cases.find((x) => x.id === m.caseId);
    const a = generateAnalysis(m, c, segs);
    if (API_MODE) await phaseAApi.saveAIAnalysis(mid, a, false);
    setState((s) => ({ analyses: { ...s.analyses, [mid]: a } }));
    meetingService.update(mid, { analysisStatus: 'Completed' });
    setProc(mid, null);
    activityService.log(`AI analysis generated (demo): ${m.title}`, 'ai');
    return a;
  },
  async updateItem(mid, section, itemId, patch) {
    const a = getState().analyses[mid];
    const cur = a[section];
    const nextSec = Array.isArray(cur) ? cur.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) : { ...cur, ...patch };
    const next = { ...a, [section]: nextSec, edited: true };
    if (API_MODE) await phaseAApi.saveAIAnalysis(mid, next, true);
    setState((s) => ({ analyses: { ...s.analyses, [mid]: next } }));
  },
  async addItem(mid, section, text, ts = null) {
    const a = getState().analyses[mid];
    const next = { ...a, [section]: [...(a[section] || []), { id: uid('a'), text, ts }], edited: true };
    if (API_MODE) await phaseAApi.saveAIAnalysis(mid, next, true);
    setState((s) => ({ analyses: { ...s.analyses, [mid]: next } }));
  },
  async removeItem(mid, section, itemId) {
    const a = getState().analyses[mid];
    const next = { ...a, [section]: a[section].filter((i) => i.id !== itemId), edited: true };
    if (API_MODE) await phaseAApi.saveAIAnalysis(mid, next, true);
    setState((s) => ({ analyses: { ...s.analyses, [mid]: next } }));
  },
};
