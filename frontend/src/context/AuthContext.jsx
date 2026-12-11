import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [watchlistIds, setWatchlistIds] = useState(new Set());

  const refreshWatchlist = useCallback(async () => {
    const token = localStorage.getItem('cinematch_token');
    if (!token) {
      setWatchlistIds(new Set());
      return;
    }
    try {
      const data = await api.getWatchlist();
      setWatchlistIds(new Set(data.watchlist.map((item) => item.movie_id)));
    } catch {
      setWatchlistIds(new Set());
    }
  }, []);

  useEffect(() => {
    async function initAuth() {
      const token = localStorage.getItem('cinematch_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getMe();
        setUser(data.user);
        await refreshWatchlist();
      } catch {
        localStorage.removeItem('cinematch_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    initAuth();
  }, [refreshWatchlist]);

  const login = async (credentials) => {
    const data = await api.login(credentials);
    localStorage.setItem('cinematch_token', data.token);
    setUser(data.user);
    await refreshWatchlist();
    return data.user;
  };

  const register = async (payload) => {
    const data = await api.register(payload);
    localStorage.setItem('cinematch_token', data.token);
    setUser(data.user);
    setWatchlistIds(new Set());
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('cinematch_token');
    setUser(null);
    setWatchlistIds(new Set());
  };

  const toggleWatchlist = async (movieId) => {
    if (!user) {
      throw new Error('AUTH_REQUIRED');
    }
    const isSaved = watchlistIds.has(movieId);
    if (isSaved) {
      await api.removeFromWatchlist(movieId);
      setWatchlistIds((prev) => {
        const next = new Set(prev);
        next.delete(movieId);
        return next;
      });
      return false;
    }
    await api.addToWatchlist(movieId);
    setWatchlistIds((prev) => new Set(prev).add(movieId));
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        watchlistIds,
        login,
        register,
        logout,
        toggleWatchlist,
        refreshWatchlist
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
