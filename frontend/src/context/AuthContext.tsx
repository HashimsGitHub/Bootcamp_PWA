import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import axios, { AxiosInstance } from 'axios';

interface User {
  id: number;
  username: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (username: string, pin: string) => Promise<void>;
  register: (username: string, pin: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  api: AxiosInstance; // pre-configured client: sends the login token and signs out on 401
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readSavedUser = (): User | null => {
  try {
    return JSON.parse(localStorage.getItem('user') ?? 'null') as User | null;
  } catch {
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(readSavedUser);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  // The API is served from the same origin as the app, so no base URL is needed
  const api = useMemo(() => {
    const client = axios.create();
    client.interceptors.request.use((config) => {
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });
    client.interceptors.response.use(
      (response) => response,
      (error) => {
        const isAuthCall = error.config?.url?.startsWith('/api/auth/');
        if (error.response?.status === 401 && !isAuthCall) logout();
        return Promise.reject(error);
      }
    );
    return client;
  }, [token, logout]);

  const startSession = (data: { user: User; token: string }) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  };

  const login = async (username: string, pin: string) => {
    startSession((await api.post('/api/auth/login', { username, pin })).data);
  };

  const register = async (username: string, pin: string) => {
    startSession((await api.post('/api/auth/register', { username, pin })).data);
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout, isAuthenticated: !!user && !!token, api }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
