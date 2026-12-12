// Axios instance for the FUTURE backend. Not used while VITE_USE_MOCK=true.
import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';
export const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false';

export const API_MODE = !USE_MOCK;
export const TOKEN_KEY = 'lexnote-token';

export const http = axios.create({ baseURL: API_BASE_URL, timeout: 30000, headers: { 'Content-Type': 'application/json' } });

http.interceptors.request.use((cfg) => {
  const token = sessionStorage.getItem('lexnote-token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});
http.interceptors.response.use((r) => r, (err) => {
  if (err.response?.status === 401) window.dispatchEvent(new CustomEvent('lexnote:unauthorized'));
  return Promise.reject(err);
});

/** Generic CRUD factory so each resource file stays tiny. */
export const crud = (resource) => ({
  list: (params) => http.get(`/${resource}`, { params }).then((r) => r.data),
  get: (id) => http.get(`/${resource}/${id}`).then((r) => r.data),
  create: (body) => http.post(`/${resource}`, body).then((r) => r.data),
  update: (id, body) => http.put(`/${resource}/${id}`, body).then((r) => r.data),
  remove: (id) => http.delete(`/${resource}/${id}`).then((r) => r.data),
});
