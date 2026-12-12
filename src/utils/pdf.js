import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { NOTE_SECTIONS } from './constants';
import { fmtDate, fmtDateTime } from './format';

export const hasNonLatin = (str) => /[^\u0000-ɏ‐-•₹…]/.test(str || '');
const clean = (s) => (s || '').replace(/₹/g, 'Rs. ').replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...');

export const notesHaveNonLatin = (note) => Object.values(note.sections).some((v) => hasNonLatin(Array.isArray(v) ? v.join(' ') : v));

export function buildNotesPdf({ meeting, client, caseObj, note }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M = 48;
  let y = M;
  const approved = note.status === 'Approved';
  const ensure = (h) => { if (y + h > H - M) { doc.addPage(); y = M; } };

  doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(20, 32, 58);
  doc.text('Smart Case Notes', M, y); y += 20;
  doc.setFontSize(10); doc.setFont('helvetica', 'normal'); doc.setTextColor(90, 100, 120);
  doc.text(clean(`${caseObj?.number || ''} · ${client?.name || ''} · ${meeting.title}`), M, y); y += 14;
  doc.text(`Status: ${note.status}${note.isAiDraft ? ' (AI DRAFT)' : ''} · Generated ${fmtDateTime(note.generatedAt)} · Reviewer: ${note.reviewer || '-'}`, M, y); y += 16;
  doc.setDrawColor(200); doc.line(M, y, W - M, y); y += 14;
  if (!approved) { doc.setTextColor(180, 83, 9); doc.setFont('helvetica', 'bold'); doc.text('AI GENERATED DRAFT - NOT APPROVED - DEMO DATA - VERIFY BEFORE USE', M, y); y += 18; }

  NOTE_SECTIONS.forEach((sec) => {
    const val = note.sections[sec.key];
    ensure(40);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(31, 71, 245); doc.text(sec.label, M, y); y += 14;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(40, 48, 65);
    const lines = sec.type === 'list' ? (val.length ? val.map((v) => `• ${clean(v)}`) : ['—']) : [clean(val) || '—'];
    lines.forEach((l) => { doc.splitTextToSize(l, W - 2 * M).forEach((ln) => { ensure(14); doc.text(ln, M, y); y += 13; }); y += 2; });
    y += 6;
  });
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) { doc.setPage(i); doc.setFontSize(8); doc.setTextColor(140); doc.text(`LexNote demo · Page ${i} of ${pages}`, W / 2, H - 22, { align: 'center' }); }
  return doc;
}

export function buildAnalyticsPdf({ stats, monthly, processing, approval, language, tasks }) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFontSize(18); doc.setTextColor(20, 32, 58); doc.text('LexNote - Analytics Report', 48, 56);
  doc.setFontSize(9); doc.setTextColor(120); doc.text(`Generated ${fmtDate(new Date().toISOString())} · Demo data stored in this browser`, 48, 72);
  autoTable(doc, { startY: 90, head: [['Metric', 'Value']], body: [['Total meetings', stats.meetings], ['Total recording hours', stats.recordingHours.toFixed(2)], ['Total clients', stats.clients], ['Total cases', stats.cases], ['Completed transcriptions', stats.transcriptions], ['Generated notes', stats.notesGenerated], ['Approved notes', stats.approved], ['Pending reviews', stats.pending]], headStyles: { fillColor: [31, 71, 245] } });
  const block = (title, head, rows) => autoTable(doc, { startY: doc.lastAutoTable.finalY + 24, head: [[title, ...head]], body: rows, headStyles: { fillColor: [109, 40, 217] } });
  block('Month', ['Meetings', 'Recording minutes'], monthly.map((m) => [m.month, m.meetings, m.minutes]));
  block('Transcription status', ['Count'], processing.map((p) => [p.name, p.value]));
  block('Notes approval status', ['Count'], approval.map((p) => [p.name, p.value]));
  block('Language', ['Segments'], language.map((p) => [p.name, p.value]));
  block('Task status', ['Count'], tasks.map((p) => [p.name, p.value]));
  return doc;
}
