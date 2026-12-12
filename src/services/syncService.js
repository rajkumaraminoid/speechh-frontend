// Loads server data into the shared store (API mode). The server is the source of truth.
import { getState, setState, emptyState } from '../context/store';
import { http } from './api/httpClient';
import { phaseAApi } from './api/phaseAApi';
import { mapBackendAnalysis } from './aiService';

const list = (path) => http.get(path).then((r) => r.data);
const opt = (p) => p.catch(() => null);

export async function hydrateFromApi(user) {
  const [clients, cases, meetings, recordings, tasks] = await Promise.all([
    list('/clients'),
    list('/cases'),
    list('/meetings'),
    list('/recordings'),
    list('/action-items'),
  ]);

  const transcripts = {};
  const speakers = {};
  const analyses = {};
  const notes = {};

  await Promise.all(
    meetings.map(async (m) => {
      const [tr, sp, an, nt, hist] = await Promise.all([
        m.transcriptStatus === 'Completed' ? opt(phaseAApi.getTranscript(m.id)) : Promise.resolve(null),
        opt(phaseAApi.getSpeakers(m.id)),
        m.analysisStatus === 'Completed' ? opt(phaseAApi.getAIAnalysis(m.id)) : Promise.resolve(null),
        m.analysisStatus === 'Completed' ? opt(phaseAApi.getNotes(m.id)) : Promise.resolve(null),
        m.analysisStatus === 'Completed' ? opt(phaseAApi.getApprovalHistory(m.id)) : Promise.resolve(null),
      ]);
      if (tr?.segments) transcripts[m.id] = tr.segments;
      if (sp?.mappings && Object.keys(sp.mappings).length) speakers[m.id] = sp.mappings;
      if (an?.data) analyses[m.id] = { ...mapBackendAnalysis(an.data), edited: an.edited, provider: an.provider, model: an.model };
      if (nt) {
        notes[m.id] = {
          meetingId: m.id,
          sections: nt.sections,
          status: nt.status,
          isAiDraft: nt.isAiDraft,
          version: nt.version,
          reviewer: hist?.[0]?.reviewerName || '',
          history: hist || [],
        };
      }
    }),
  );

  const st = getState();
  const ids = new Set(meetings.map((m) => m.id));
  const keep = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => ids.has(k)));
  setState({
    clients,
    cases,
    recordings,
    meetings,
    transcripts,
    speakers,
    analyses,
    notes,
    tasks,
    settings: user ? { ...st.settings, profile: { ...st.settings.profile, name: user.name, email: user.email, role: user.title || user.role } } : st.settings,
  });
}

export const wipeLocalData = () => setState({ ...emptyState(), processing: {} });
