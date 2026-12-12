export const ADVOCATES = ['Adv. Priya Natarajan', 'Adv. S. Venkatraman', 'Adv. Lakshmi Narayanan'];
export const CASE_TYPES = ['Civil – Property', 'Civil – Partition', 'Criminal – NI Act 138', 'Family – Maintenance', 'Rent Control / Tenancy', 'Probate & Succession', 'Consumer', 'Labour', 'Corporate'];
export const CASE_STATUSES = ['Open', 'In Progress', 'On Hold', 'Closed'];
export const COURTS = ['Madras High Court', 'Principal District Court, Chennai', 'City Civil Court, Chennai', 'Metropolitan Magistrate Court, Saidapet', 'Family Court, Chennai', 'Small Causes Court, Chennai', 'District Munsif Court, Tambaram'];
export const MEETING_TYPES = ['Initial Consultation', 'Follow-up Meeting', 'Case Strategy', 'Document Review', 'Settlement Discussion', 'Phone Consultation'];
export const PARTICIPANT_ROLES = ['Advocate', 'Client', 'Other participant'];
export const TASK_PRIORITIES = ['High', 'Medium', 'Low'];
export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const LANG_LABELS = { ta: 'Tamil', 'ta-en': 'Tanglish', en: 'English', mixed: 'Tamil + English' };
export const SPEAKER_COLORS = ['#3366ff', '#8b5cf6', '#0d9488', '#f59e0b', '#e11d48', '#0ea5e9'];
export const NOTE_STATUS = { PENDING: 'Pending Review', APPROVED: 'Approved', REJECTED: 'Rejected' };

export const NOTE_SECTIONS = [
  { key: 'meetingInfo', label: 'Meeting Information', type: 'text' },
  { key: 'clientInfo', label: 'Client Information', type: 'text' },
  { key: 'caseInfo', label: 'Case Information', type: 'text' },
  { key: 'quickSummary', label: 'Quick Summary', type: 'text' },
  { key: 'detailedSummary', label: 'Detailed Summary', type: 'text' },
  { key: 'clientBackground', label: 'Client Background', type: 'text' },
  { key: 'clientStatements', label: 'Client Statements', type: 'list' },
  { key: 'advocateDiscussion', label: 'Advocate Discussion', type: 'list' },
  { key: 'keyFacts', label: 'Key Facts', type: 'list' },
  { key: 'legalTopics', label: 'Legal Topics', type: 'list' },
  { key: 'importantDates', label: 'Important Dates', type: 'list' },
  { key: 'documentsMentioned', label: 'Documents Mentioned', type: 'list' },
  { key: 'clientConcerns', label: 'Client Concerns', type: 'list' },
  { key: 'contradictions', label: 'Contradictions', type: 'list' },
  { key: 'missingInfo', label: 'Missing Information', type: 'list' },
  { key: 'nextActions', label: 'Next Action Items', type: 'list' },
  { key: 'followUpQuestions', label: 'Follow-up Questions', type: 'list' },
  { key: 'verificationNotes', label: 'Verification Notes', type: 'text' },
];

export const AI_SECTIONS = [
  { key: 'overallSummary', label: 'Overall Summary', single: true },
  { key: 'quickSummary', label: 'Quick Summary', single: true },
  { key: 'clientStatements', label: 'Client Statements' },
  { key: 'advocateDiscussion', label: 'Advocate Discussion' },
  { key: 'keyFacts', label: 'Key Facts' },
  { key: 'clientConcerns', label: 'Client Concerns' },
  { key: 'legalTopics', label: 'Legal Topics Mentioned' },
  { key: 'importantDates', label: 'Important Dates' },
  { key: 'documents', label: 'Documents Mentioned' },
  { key: 'names', label: 'Important Names' },
  { key: 'financial', label: 'Financial Details' },
  { key: 'contradictions', label: 'Potential Contradictions' },
  { key: 'missing', label: 'Missing Information' },
  { key: 'followUps', label: 'Suggested Follow-up Questions' },
  { key: 'actions', label: 'Extracted Action Items' },
];
