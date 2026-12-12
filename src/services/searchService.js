const has = (text, q) => (text || '').toString().toLowerCase().includes(q);

export const searchService = {
  search(s, query) {
    const q = (query || '').trim().toLowerCase();
    if (q.length < 2) return null;
    const clientName = (id) => s.clients.find((c) => c.id === id)?.name || '';
    const meetingTitle = (id) => s.meetings.find((m) => m.id === id)?.title || '';
    const res = {
      Clients: s.clients.filter((c) => [c.name, c.email, c.phone, c.id, c.occupation].some((v) => has(v, q))).map((c) => ({ id: c.id, title: c.name, sub: `${c.id} · ${c.email}`, to: `/clients/${c.id}` })),
      Cases: s.cases.filter((c) => [c.number, c.title, c.type, c.court, c.description].some((v) => has(v, q))).map((c) => ({ id: c.id, title: `${c.number} – ${c.title}`, sub: `${c.type} · ${clientName(c.clientId)}`, to: `/cases/${c.id}` })),
      Meetings: s.meetings.filter((m) => [m.title, m.type, m.id].some((v) => has(v, q))).map((m) => ({ id: m.id, title: m.title, sub: `${m.id} · ${clientName(m.clientId)}`, to: `/history?meeting=${m.id}` })),
      Recordings: s.recordings.filter((r) => has(r.title, q)).map((r) => ({ id: r.id, title: r.title, sub: `Recording · ${clientName(s.meetings.find((m) => m.id === r.meetingId)?.clientId)}`, to: `/recordings?open=${r.id}` })),
      'Transcript text': Object.entries(s.transcripts).flatMap(([mid, segs]) => segs.filter((g) => has(g.text, q)).map((g) => ({ id: g.id, title: g.text, sub: `${meetingTitle(mid)} · ${Math.floor(g.start / 60)}:${String(g.start % 60).padStart(2, '0')}`, to: `/transcriptions?meeting=${mid}&t=${g.start}` }))),
      'AI summaries': Object.entries(s.analyses).filter(([, a]) => has(a.overallSummary?.text, q) || has(a.quickSummary?.text, q)).map(([mid, a]) => ({ id: mid, title: a.quickSummary?.text, sub: meetingTitle(mid), to: `/ai-intelligence?meeting=${mid}` })),
      'Key facts': Object.entries(s.analyses).flatMap(([mid, a]) => (a.keyFacts || []).filter((k) => has(k.text, q)).map((k) => ({ id: k.id, title: k.text, sub: meetingTitle(mid), to: `/ai-intelligence?meeting=${mid}` }))),
      'Action items': s.tasks.filter((t) => has(t.title, q) || has(t.description, q)).map((t) => ({ id: t.id, title: t.title, sub: `${t.status} · ${clientName(t.clientId)}`, to: `/tasks?task=${t.id}` })),
    };
    return Object.fromEntries(Object.entries(res).filter(([, v]) => v.length));
  },
};
