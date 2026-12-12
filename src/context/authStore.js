import { create } from 'zustand';
import { authApi } from '../services/api/authApi';
import { TOKEN_KEY } from '../services/api/httpClient';
import { hydrateFromApi, wipeLocalData } from '../services/syncService';

const read = () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } };
const write = (t) => { try { t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ } };

export const useAuth = create((set, get) => ({
  status: 'checking', // checking | anon | authed | error
  user: null,
  error: '',
  async init() {
    if (!read()) return set({ status: 'anon' });
    try {
      const user = await authApi.me();
      await hydrateFromApi(user);
      set({ status: 'authed', user, error: '' });
    } catch (e) {
      if (e.response?.status === 401) { write(null); set({ status: 'anon', user: null }); }
      else set({ status: 'error', error: e.response ? `Server error (${e.response.status})` : 'Cannot reach the server.' });
    }
  },
  async login(email, password) {
    const data = await authApi.login(email, password); // throws on 401/429
    write(data.accessToken);
    await hydrateFromApi(data.user);
    set({ status: 'authed', user: data.user, error: '' });
  },
  async logout(message = '') {
    try { if (read()) await authApi.logout(); } catch { /* token may already be invalid */ }
    write(null);
    wipeLocalData(); // do not leave client data in this browser after sign-out
    set({ status: 'anon', user: null, error: message });
  },
}));
