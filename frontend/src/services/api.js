const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('cinematch_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      'Backend API is not connected to this deployment. Set VITE_API_URL in Vercel to your deployed backend URL.'
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getMovies: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        qs.set(k, v);
      }
    });
    const query = qs.toString();
    return request(`/movies${query ? `?${query}` : ''}`);
  },
  getFilters: () => request('/movies/filters'),
  getMovie: (id) => request(`/movies/${id}`),
  getRecommendations: (id) => request(`/movies/${id}/recommendations`),

  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  getWatchlist: () => request('/watchlist'),
  addToWatchlist: (movie_id) => request('/watchlist', { method: 'POST', body: JSON.stringify({ movie_id }) }),
  removeFromWatchlist: (movieId) => request(`/watchlist/${movieId}`, { method: 'DELETE' }),

  getReviews: (movieId) => request(`/reviews/movie/${movieId}`),
  saveReview: (payload) => request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  deleteReview: (reviewId) => request(`/reviews/${reviewId}`, { method: 'DELETE' }),

  getAnalytics: () => request('/analytics/overview'),

  adminCreateMovie: (payload) => request('/admin/movies', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdateMovie: (id, payload) => request(`/admin/movies/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  adminDeleteMovie: (id) => request(`/admin/movies/${id}`, { method: 'DELETE' }),
  adminGetUsers: () => request('/admin/users')
};
