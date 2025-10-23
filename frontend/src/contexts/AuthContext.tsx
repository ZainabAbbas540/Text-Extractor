// --- START OF FILE frontend/src/contexts/AuthContext.tsx ---

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

 interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  signup: (name: string, email: string, password: string) => Promise<void>;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const checkLoggedIn = () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      if (storedToken && storedUser) {
        setUser(JSON.parse(storedUser));
        axios.defaults.headers.common['x-auth-token'] = storedToken;
      }
    };
    checkLoggedIn();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // API CALL: Authenticates the user with the backend
      const response = await axios.post(`${API_URL}/auth/login`, { email, password });
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      axios.defaults.headers.common['x-auth-token'] = token;
      setUser(userData);
    } catch (error: any) {
      if (error.response && error.response.data) {
        throw new Error(error.response.data.msg || 'Login failed');
      }
      throw new Error('Login failed. Please try again.');
    }
  };

  const signup = async (name: string, email: string, password: string) => {
    try {
      // API CALL: Registers a new user with the backend
      const response = await axios.post(`${API_URL}/auth/signup`, { name, email, password });
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      axios.defaults.headers.common['x-auth-token'] = token;
      setUser(userData);
    } catch (error: any) {
      if (error.response && error.response.data) {
        throw new Error(error.response.data.msg || 'Signup failed');
      }
      throw new Error('Signup failed. Please try again.');
    }
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['x-auth-token'];
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      logout,
      signup,
      updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};