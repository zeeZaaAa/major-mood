import React, { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { api, setAccessToken } from '../api/axios';
import type { UserModel } from '../models/user.model';

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserModel | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserModel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, {}, { withCredentials: true });
        const token = res.data.accessToken;

        if (!isMounted) return;
        
        setAccessToken(token);

        const profileRes = await api.get('/user/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setUser(profileRes.data);
      } catch (err) {
        setAccessToken(null);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, loading, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};