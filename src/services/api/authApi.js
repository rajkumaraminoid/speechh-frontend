import { http } from './httpClient';
// TODO(backend): POST /auth/login, /auth/refresh, GET /auth/me
export const authApi = {
  login: (email, password) => http.post('/auth/login', { email, password }).then((r) => r.data),
  me: () => http.get('/auth/me').then((r) => r.data),
  logout: () => http.post('/auth/logout').then((r) => r.data),
  changePassword: (currentPassword, newPassword) => http.post('/auth/change-password', { current_password: currentPassword, new_password: newPassword }).then((r) => r.data),
};
