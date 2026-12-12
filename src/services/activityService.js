import { getState, setState } from '../context/store';
import { uid } from '../utils/format';

export const activityService = {
  log(text, type = 'info') {
    setState((s) => ({ activities: [{ id: uid('act'), at: new Date().toISOString(), text, type }, ...s.activities].slice(0, 100) }));
  },
  notify(text, link = '/') {
    if (!getState().settings.notifications.approvalNotifications && link === '/approval') return;
    setState((s) => ({ notifications: [{ id: uid('n'), text, at: new Date().toISOString(), read: false, link }, ...s.notifications].slice(0, 50) }));
  },
  markAllRead() { setState((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })); },
  markRead(id) { setState((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })); },
  clearNotifications() { setState({ notifications: [] }); },
};
