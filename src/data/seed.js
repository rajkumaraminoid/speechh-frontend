import { daysFromNow } from '../utils/format';
import { generateTranscript, generateAnalysis, generateNotes, defaultSpeakers, tasksFromAnalysis } from './generators';

const ADV = 'Adv. Priya Natarajan';

export const defaultSettings = {
  profile: { name: 'Adv. Priya Natarajan', email: 'priya.natarajan@lexnote.demo', role: 'Senior Advocate', avatar: '' },
  preferences: { theme: 'light', language: 'English', defaultMeetingType: 'Initial Consultation', defaultNoteFormat: 'Structured (18 sections)' },
  recording: { micDeviceId: '', audioQuality: 'Standard (128 kbps)', autoSaveOnStop: false, noiseSuppression: true, echoCancellation: true },
  ai: { summaryFormat: 'Concise paragraph', language: 'Tamil + English', noteSections: 'All sections' },
  privacy: { retention: '1 year', requireConsent: true },
  notifications: { reminders: true, taskNotifications: true, approvalNotifications: true },
};

const clients = [
  { id: 'CL-1001', name: 'Rajesh Kumaran', email: 'rajesh.kumaran@example.com', phone: '+91 98400 11223', dob: '1979-04-12', gender: 'Male', occupation: 'Textile Trader', address: '14, Gandhi Street, Tambaram, Chennai 600045', idProof: 'Aadhaar ending 4521', status: 'Active', createdAt: daysFromNow(-120) },
  { id: 'CL-1002', name: 'Meenakshi Sundaram', email: 'meenakshi.s@example.com', phone: '+91 98410 55667', dob: '1968-09-02', gender: 'Female', occupation: 'Retired Teacher', address: '27, Kamarajar Salai, Madurai 625009', idProof: 'PAN ending 7783F', status: 'Active', createdAt: daysFromNow(-95) },
  { id: 'CL-1003', name: 'Arun Prakash', email: 'arun.prakash@example.com', phone: '+91 99620 88990', dob: '1985-01-23', gender: 'Male', occupation: 'Finance Consultant', address: '5, Lake View Road, Velachery, Chennai 600042', idProof: 'Aadhaar ending 1190', status: 'Active', createdAt: daysFromNow(-60) },
  { id: 'CL-1004', name: 'Fathima Begum', email: 'fathima.begum@example.com', phone: '+91 90030 22114', dob: '1990-06-17', gender: 'Female', occupation: 'Homemaker', address: '82, Mount Road, Chennai 600002', idProof: 'Voter ID ending 3358', status: 'Active', createdAt: daysFromNow(-40) },
  { id: 'CL-1005', name: 'Karthik Venkatesh', email: 'karthik.v@example.com', phone: '+91 97890 33445', dob: '1974-11-30', gender: 'Male', occupation: 'Shop Owner', address: '9, Usman Road, T Nagar, Chennai 600017', idProof: 'Aadhaar ending 9027', status: 'Inactive', createdAt: daysFromNow(-25) },
];

const cases = [
  { id: 'cs1', number: 'CS-2026-0142', title: 'Kumaran vs Ramasamy – Tambaram Land Title', clientId: 'CL-1001', advocate: ADV, type: 'Civil – Property', court: 'District Munsif Court, Tambaram', status: 'In Progress', createdAt: daysFromNow(-70), description: 'Dispute over title to ~2,400 sq ft of land at Tambaram. Opposing party relies on a settlement deed allegedly registered in 2019.', importantDates: [{ label: 'Legal notice due', date: daysFromNow(5) }, { label: 'Filing target', date: daysFromNow(25) }], documents: [{ name: 'Sale Deed 2184/1998 (certified copy)', type: 'PDF' }, { name: 'Patta copy', type: 'PDF' }] },
  { id: 'cs2', number: 'CS-2026-0155', title: 'Sundaram Family Partition Suit', clientId: 'CL-1002', advocate: 'Adv. S. Venkatraman', type: 'Civil – Partition', court: 'Principal District Court, Chennai', status: 'Open', createdAt: daysFromNow(-55), description: 'Partition of ancestral property among legal heirs.', importantDates: [{ label: 'Next hearing', date: daysFromNow(14) }], documents: [{ name: 'Family tree affidavit', type: 'DOCX' }] },
  { id: 'cs3', number: 'CS-2026-0161', title: 'Prakash vs Suresh – Cheque Dishonour', clientId: 'CL-1003', advocate: ADV, type: 'Criminal – NI Act 138', court: 'Metropolitan Magistrate Court, Saidapet', status: 'Open', createdAt: daysFromNow(-30), description: 'Complaint regarding dishonour of cheque no. 458921 (₹5 lakh).', importantDates: [{ label: 'Return memo date', date: '2026-10-20T00:00:00.000Z' }], documents: [{ name: 'Bank return memo', type: 'PDF' }] },
  { id: 'cs4', number: 'CS-2026-0170', title: 'Begum – Maintenance Petition', clientId: 'CL-1004', advocate: 'Adv. Lakshmi Narayanan', type: 'Family – Maintenance', court: 'Family Court, Chennai', status: 'Open', createdAt: daysFromNow(-12), description: 'Petition for maintenance under applicable family law.', importantDates: [], documents: [] },
  { id: 'cs5', number: 'CS-2026-0178', title: 'Venkatesh vs Anwar – Shop Eviction & Arrears', clientId: 'CL-1005', advocate: ADV, type: 'Rent Control / Tenancy', court: 'Small Causes Court, Chennai', status: 'In Progress', createdAt: daysFromNow(-10), description: 'Recovery of rent arrears and eviction of commercial tenant in T Nagar.', importantDates: [{ label: 'Notice to be served', date: daysFromNow(4) }], documents: [{ name: 'Rental agreement (expired)', type: 'PDF' }] },
  { id: 'cs6', number: 'CS-2026-0183', title: 'Sundaram Will Probate', clientId: 'CL-1002', advocate: 'Adv. S. Venkatraman', type: 'Probate & Succession', court: 'Madras High Court', status: 'On Hold', createdAt: daysFromNow(-8), description: 'Probate of the registered will of the late Mr. Sundaram.', importantDates: [], documents: [{ name: 'Registered Will', type: 'PDF' }] },
];

const mk = (id, title, clientId, caseId, type, daysAgo, durationSec, participants, extra = {}) => ({
  id, title, clientId, caseId, type, date: daysFromNow(-daysAgo, 11), durationSec, participants,
  recordingId: null, transcriptStatus: 'Not started', analysisStatus: 'Not started', consent: true, ...extra,
});
const P = (cname, extra = []) => [{ name: ADV, role: 'Advocate' }, { name: cname, role: 'Client' }, ...extra];

const meetings = [
  mk('MT-3001', 'Initial consultation – property documents', 'CL-1001', 'cs1', 'Initial Consultation', 26, 1842, P('Rajesh Kumaran'), { recordingId: 'rec1', transcriptStatus: 'Completed', analysisStatus: 'Completed' }),
  mk('MT-3002', 'Follow-up – encumbrance certificate review', 'CL-1001', 'cs1', 'Follow-up Meeting', 12, 1210, P('Rajesh Kumaran'), { recordingId: 'rec2', transcriptStatus: 'Completed', analysisStatus: 'Completed' }),
  mk('MT-3003', 'Partition suit strategy', 'CL-1002', 'cs2', 'Case Strategy', 8, 2310, P('Meenakshi Sundaram'), { recordingId: 'rec3', transcriptStatus: 'Completed', analysisStatus: 'Completed' }),
  mk('MT-3004', 'Cheque bounce notice review', 'CL-1003', 'cs3', 'Document Review', 7, 940, P('Arun Prakash'), { recordingId: 'rec4', transcriptStatus: 'Completed', analysisStatus: 'Completed' }),
  mk('MT-3005', 'Maintenance petition intake', 'CL-1004', 'cs4', 'Initial Consultation', 5, 1560, P('Fathima Begum'), { recordingId: 'rec5' }),
  mk('MT-3006', 'Tenancy eviction consultation', 'CL-1005', 'cs5', 'Initial Consultation', 3, 1105, P('Karthik Venkatesh', [{ name: 'Vishal Karthik', role: 'Other participant' }]), { recordingId: 'rec6', transcriptStatus: 'Completed', analysisStatus: 'Completed' }),
];

const recordings = meetings.map((m, i) => ({
  id: `rec${i + 1}`, meetingId: m.id, title: m.title, durationSec: m.durationSec, createdAt: m.date, hasAudio: false, mimeType: '', size: 0, source: 'sample', status: 'Saved',
}));

export const buildSeed = () => {
  const transcripts = {}, speakers = {}, analyses = {}, notes = {}, tasks = [];
  meetings.forEach((m) => {
    if (m.transcriptStatus !== 'Completed') return;
    const c = cases.find((x) => x.id === m.caseId);
    const cl = clients.find((x) => x.id === m.clientId);
    transcripts[m.id] = generateTranscript(m, c);
    speakers[m.id] = defaultSpeakers(cl.name);
    if (m.analysisStatus === 'Completed') analyses[m.id] = generateAnalysis(m, c, transcripts[m.id]);
  });
  const mkNotes = (mid) => {
    const m = meetings.find((x) => x.id === mid);
    return generateNotes(m, clients.find((x) => x.id === m.clientId), cases.find((x) => x.id === m.caseId), analyses[mid]);
  };
  notes['MT-3001'] = mkNotes('MT-3001');
  notes['MT-3001'].status = 'Approved'; notes['MT-3001'].isAiDraft = false; notes['MT-3001'].reviewer = ADV;
  notes['MT-3001'].history.push({ id: 'h-a1', at: daysFromNow(-24), action: 'Approved', by: ADV, comment: 'Verified against recording and sale deed copy.' });
  notes['MT-3002'] = mkNotes('MT-3002');
  notes['MT-3004'] = mkNotes('MT-3004');
  notes['MT-3004'].status = 'Rejected'; notes['MT-3004'].reviewer = ADV;
  notes['MT-3004'].history.push({ id: 'h-r1', at: daysFromNow(-5), action: 'Rejected', by: ADV, comment: 'Return memo date missing; regenerate after confirming dates.' });
  notes['MT-3006'] = mkNotes('MT-3006');
  ['MT-3001', 'MT-3004', 'MT-3006'].forEach((mid) => {
    const m = meetings.find((x) => x.id === mid);
    tasks.push(...tasksFromAnalysis(m, analyses[mid]));
  });
  tasks.push({ id: 'task-x1', title: 'Collect court fee receipt', description: 'Collect and file the court fee receipt for the Tambaram suit.', clientId: 'CL-1001', caseId: 'cs1', meetingId: null, assignee: 'Clerk – Murali', priority: 'Low', dueDate: daysFromNow(9), status: 'In Progress', source: 'Manual', createdAt: daysFromNow(-2) });
  const done = tasks[0]; done.status = 'Completed';
  const meetingsOut = meetings.map((m) => ({ ...m, createdAt: m.date }));
  const activities = [
    { id: 'act1', at: daysFromNow(-3), text: 'Meeting recorded: Tenancy eviction consultation', type: 'recording' },
    { id: 'act2', at: daysFromNow(-5), text: 'Notes rejected: Cheque bounce notice review', type: 'approval' },
    { id: 'act3', at: daysFromNow(-12), text: 'AI notes generated (demo): Follow-up – encumbrance certificate review', type: 'notes' },
    { id: 'act4', at: daysFromNow(-24), text: 'Notes approved: Initial consultation – property documents', type: 'approval' },
    { id: 'act5', at: daysFromNow(-30), text: 'Case created: CS-2026-0161', type: 'case' },
  ];
  return {
    clients, cases, meetings: meetingsOut, recordings, transcripts, speakers, analyses, notes, tasks, activities,
    notifications: [
      { id: 'n1', text: '2 AI notes are awaiting your review', at: daysFromNow(0, 9), read: false, link: '/approval' },
      { id: 'n2', text: 'A task is overdue: Client to send WhatsApp screenshots', at: daysFromNow(-1, 9), read: false, link: '/tasks' },
    ],
    settings: defaultSettings,
  };
};
