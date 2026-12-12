/** Turns an Axios/FastAPI error into a short human-readable message. */
export const apiError = (e) => {
  if (!e) return 'Something went wrong.';
  if (e.response) {
    const d = e.response.data?.detail;
    if (typeof d === 'string') return d;
    if (Array.isArray(d)) return d.map((x) => `${(x.loc || []).filter((p) => p !== 'body').join('.')}: ${x.msg}`.replace(/^: /, '')).join('; ');
    if (e.response.status === 413) return 'The file is too large.';
    return `Server error (${e.response.status}).`;
  }
  if (e.code === 'ERR_NETWORK' || e.request) return 'Cannot reach the server. Check your connection and that the API is running.';
  return e.message || 'Something went wrong.';
};
