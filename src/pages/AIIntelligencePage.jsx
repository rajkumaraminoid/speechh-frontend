import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { NotebookPen, RefreshCw, Sparkles } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import MeetingSelect from '../components/common/MeetingSelect';
import ProcessingBar from '../components/common/ProcessingBar';
import EmptyState from '../components/common/EmptyState';
import Badge from '../components/common/Badge';
import EditableItem from '../components/ai-intelligence/EditableItem';
import AnalysisSection from '../components/ai-intelligence/AnalysisSection';
import { useMeetingBundle } from '../hooks/useApp';
import { useMeetingParam } from '../hooks/useMeetingParam';
import { aiService } from '../services/aiService';
import { API_MODE } from '../services/api/httpClient';
import { notesService } from '../services/notesService';
import { useUI } from '../context/UIContext';
import { AI_SECTIONS } from '../utils/constants';
import { fmtDateTime } from '../utils/format';

export default function AIIntelligencePage() {
  const [mid, setMid] = useMeetingParam((m) => m.analysisStatus === 'Completed');
  const { meeting, transcript, speakers, analysis, processing, client, caseObj } = useMeetingBundle(mid);
  const hasUnassignedSpeakers = !speakers || Object.keys(speakers).length === 0 || Object.values(speakers).some((s) => !s?.name);
  const { toast, confirm } = useUI();
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);

  const run = async () => {
    if (analysis?.edited && !(await confirm({ title: 'Re-run analysis?', message: 'Your manual edits to the analysis will be replaced by newly generated output.', confirmLabel: 'Re-run analysis', tone: 'primary' }))) return;
    try {
      await aiService.simulate(mid);
      toast(API_MODE ? 'AI analysis generated.' : 'Demo AI analysis generated.');
    } catch (e) {
      toast(e.response?.data?.detail || e.message || 'AI analysis failed.', 'error');
    }
  };
  const genNotes = async () => {
    if (notesService.get(mid) && !(await confirm({ title: 'Regenerate case notes?', message: 'Existing notes for this meeting will be replaced by a new AI draft and will need approval again.', confirmLabel: 'Regenerate notes', tone: 'primary' }))) return;
    setBusy(true); await notesService.generate(mid); setBusy(false); toast('Case notes generated as an AI draft – pending your review.'); nav(`/notes?meeting=${mid}`);
  };

  if (!meeting) return <><PageHeader icon={Sparkles} title="AI Intelligence" /><div className="card"><EmptyState title="No meetings yet" action={<Link to="/studio" className="btn-primary">Record a meeting</Link>} /></div></>;

  return (
    <>
      <PageHeader icon={Sparkles} title="AI Conversation Intelligence" subtitle="Structured analysis of the meeting with source timestamps."
        actions={analysis && <><button className="btn-secondary" onClick={run} disabled={!!processing}><RefreshCw size={15} />Re-run analysis</button><button className="btn-primary" onClick={genNotes} disabled={busy || !!processing}><NotebookPen size={15} />{notesService.get(mid) ? 'Regenerate case notes' : 'Generate case notes'}</button></>} />
      <p className="mb-4 text-xs text-slate-500">
        Analysis depends on transcript quality. Review and correct the transcript before generating.
        {hasUnassignedSpeakers && ' Assign speakers for better client and advocate sections.'}
      </p>
      <div className="mb-4 grid gap-4 lg:grid-cols-3">
        <MeetingSelect value={mid} onChange={setMid} />
        <div className="card flex flex-wrap items-center gap-x-6 gap-y-1 p-3 text-sm lg:col-span-2"><span><span className="text-xs text-slate-500">Client </span><b>{client?.name}</b></span><span><span className="text-xs text-slate-500">Case </span><b>{caseObj?.number}</b></span>{analysis && <span className="text-xs text-slate-500">Generated {fmtDateTime(analysis.generatedAt)}{analysis.edited && <Badge tone="blue" className="ml-2">Edited</Badge>}</span>}</div>
      </div>
      <ProcessingBar processing={processing} />
      {meeting.transcriptStatus !== 'Completed' && !processing && <div className="card"><EmptyState title="Transcript required" message="AI analysis works from a transcript. Run the demo transcription first." action={<Link className="btn-primary" to={`/transcriptions?meeting=${mid}`}>Go to Transcription Center</Link>} /></div>}
      {meeting.transcriptStatus === 'Completed' && meeting.analysisStatus === 'Failed' && !analysis && !processing && (
        <div className="card">
          <EmptyState
            icon={Sparkles}
            title="AI analysis failed"
            message={meeting.analysisError || 'Gemini is busy. Please try again in a few minutes.'}
            action={<button className="btn-primary" onClick={run}><RefreshCw size={16} />Retry</button>}
          />
        </div>
      )}
      {meeting.transcriptStatus === 'Completed' && meeting.analysisStatus === 'Failed' && analysis && !processing && (
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <span>{meeting.analysisError || 'Gemini is busy. Please try again in a few minutes.'}</span>
          <button className="btn-secondary" onClick={run}><RefreshCw size={15} />Retry</button>
        </div>
      )}
      {meeting.transcriptStatus === 'Completed' && meeting.analysisStatus !== 'Failed' && !analysis && !processing && <div className="card"><EmptyState icon={Sparkles} title="No analysis yet" message={`Run Gemini AI analysis on the ${transcript.length}-segment transcript.`} action={<button className="btn-primary" onClick={run}><Sparkles size={16} />Run AI analysis</button>} /></div>}
      {analysis && (
        <div className="space-y-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {['overallSummary', 'quickSummary'].map((k) => (
              <div key={k} className="card p-4"><h3 className="mb-2 text-sm font-semibold">{AI_SECTIONS.find((s) => s.key === k).label}</h3>
                <EditableItem item={analysis[k]} meetingId={mid} multiline onSave={(t) => aiService.updateItem(mid, k, null, { text: t })} /></div>
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {AI_SECTIONS.filter((s) => !s.single).map((s) => <AnalysisSection key={s.key} meetingId={mid} section={s} items={analysis[s.key] || []} />)}
          </div>
        </div>
      )}
    </>
  );
}
