export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || '');
export const isPhone = (v) => (v || '').replace(/\D/g, '').length >= 10 && /^[+\d][\d\s()-]+$/.test(v || '');
export const required = (v) => (typeof v === 'string' ? v.trim().length > 0 : !!v);
