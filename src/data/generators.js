// DEMO generators: turn scripted topics into transcript / AI analysis / notes. No real AI involved.
import { TOPICS, topicForCase } from './mockTopics';
import { uid, fmtClock, fmtDate, fmtDuration, daysFromNow } from '../utils/format';
import { SPEAKER_COLORS } from '../utils/constants';

export const defaultSpeakers = (clientName = 'Client') => ({
  S1: { id: 'S1', label: 'Speaker 1', name: 'Adv. Priya Natarajan', role: 'Advocate', color: SPEAKER_COLORS[0] },
  S2: { id: 'S2', label: 'Speaker 2', name: clientName, role: 'Client', color: SPEAKER_COLORS[1] },
  S3: { id: 'S3', label: 'Speaker 3', name: 'Participant', role: 'Other participant', color: SPEAKER_COLORS[2] },
});

// Speakers as produced by "diarization" before manual assignment (unassigned).
export const unassignedSpeakers = () => ({
  S1: { id: 'S1', label: 'Speaker 1', name: 'Speaker 1', role: 'Unassigned', color: SPEAKER_COLORS[0] },
  S2: { id: 'S2', label: 'Speaker 2', name: 'Speaker 2', role: 'Unassigned', color: SPEAKER_COLORS[1] },
  S3: { id: 'S3', label: 'Speaker 3', name: 'Speaker 3', role: 'Unassigned', color: SPEAKER_COLORS[2] },
});

export const topicKeyFor = (caseObj) => topicForCase(caseObj?.type);

export const generateTranscript = (meeting, caseObj, scale = 1) => {
  const t = TOPICS[topicKeyFor(caseObj)];
  return t.segments.map((s, i) => ({
    id: uid('seg'),
    speaker: s.speaker,
    start: Math.round(s.start * scale),
    text: s.text,
    lang: s.lang,
    important: !!s.important,
    uncertain: !!s.uncertain,
  }));
};

const resolveTs = (segments, i) => (i == null || !segments[i] ? null : segments[i].start);

export const generateAnalysis = (meeting, caseObj, segments) => {
  const t = TOPICS[topicKeyFor(caseObj)];
  const out = {
    meetingId: meeting.id,
    generatedAt: new Date().toISOString(),
    edited: false,
    overallSummary: { id: uid('a'), text: t.overall, ts: null },
    quickSummary: { id: uid('a'), text: t.quick, ts: null },
  };
  Object.entries(t.sections).forEach(([k, items]) => {
    out[k] = items.map((it) => ({ id: uid('a'), text: it.text, ts: resolveTs(segments, it.seg), priority: it.priority, dueIn: it.dueIn }));
  });
  return out;
};

const lines = (arr = []) => arr.map((i) => (i.ts != null ? `${i.text} [${fmtClock(i.ts)}]` : i.text));

export const generateNotes = (meeting, client, caseObj, analysis, existing) => {
  const t = TOPICS[topicKeyFor(caseObj)];
  return {
    meetingId: meeting.id,
    status: 'Pending Review',
    isAiDraft: true,
    generatedAt: new Date().toISOString(),
    reviewer: null,
    version: (existing?.version || 0) + 1,
    sections: {
      meetingInfo: `${meeting.title} · ${meeting.type} · ${fmtDate(meeting.date)} · Duration ${fmtDuration(meeting.durationSec)} · Participants: ${(meeting.participants || []).map((p) => `${p.name} (${p.role})`).join(', ') || '—'}`,
      clientInfo: `${client?.name || '—'} (${client?.id || '—'}) · ${client?.phone || ''} · ${client?.email || ''}`,
      caseInfo: `${caseObj?.number || '—'} – ${caseObj?.title || ''} · ${caseObj?.type || ''} · ${caseObj?.court || ''} · Advocate: ${caseObj?.advocate || ''}`,
      quickSummary: analysis.quickSummary?.text || '',
      detailedSummary: analysis.overallSummary?.text || '',
      clientBackground: t.background,
      clientStatements: lines(analysis.clientStatements),
      advocateDiscussion: lines(analysis.advocateDiscussion),
      keyFacts: lines(analysis.keyFacts),
      legalTopics: lines(analysis.legalTopics),
      importantDates: lines(analysis.importantDates),
      documentsMentioned: lines(analysis.documents),
      clientConcerns: lines(analysis.clientConcerns),
      contradictions: lines(analysis.contradictions),
      missingInfo: lines(analysis.missing),
      nextActions: (analysis.actions || []).map((a) => a.text),
      followUpQuestions: lines(analysis.followUps),
      verificationNotes: 'DEMO DATA – generated from a scripted sample conversation, not from real AI transcription. All statements, dates and amounts must be verified against the recording and source documents before use.',
    },
    history: [{ id: uid('h'), at: new Date().toISOString(), action: 'Generated (demo)', by: 'System (demo)', comment: 'AI draft created from simulated analysis.' }],
  };
};

export const tasksFromAnalysis = (meeting, analysis) =>
  (analysis.actions || []).map((a) => ({
    id: uid('task'),
    title: a.text.length > 70 ? `${a.text.slice(0, 67)}…` : a.text,
    description: a.text,
    clientId: meeting.clientId,
    caseId: meeting.caseId,
    meetingId: meeting.id,
    assignee: /^client/i.test(a.text) ? 'Client' : 'Adv. Priya Natarajan',
    priority: a.priority || 'Medium',
    dueDate: daysFromNow(a.dueIn ?? 5),
    status: 'Pending',
    source: 'AI extracted (demo)',
    createdAt: new Date().toISOString(),
  }));
