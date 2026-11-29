import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('adminUser');

    if (!token || !userData) {
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.getMe();
      const admin = response.data.data.admin;
      localStorage.setItem('adminUser', JSON.stringify(admin));
      setUser(admin);
    } catch {
      localStorage.removeItem('authToken');
      localStorage.removeItem('adminUser');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    const { admin, token } = response.data.data;
    
    localStorage.setItem('authToken', token);
    localStorage.setItem('adminUser', JSON.stringify(admin));
    setUser(admin);
    
    return response.data;
  };

  const register = async (data) => {
    const response = await authAPI.register(data);
    const { admin, token } = response.data.data;
    
    localStorage.setItem('authToken', token);
    localStorage.setItem('adminUser', JSON.stringify(admin));
    setUser(admin);
    
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('adminUser');
    setUser(null);
  };

  const updateProfile = async (data) => {
    const response = await authAPI.updateProfile(data);
    const updatedUser = { ...user, ...response.data.data.admin };
    localStorage.setItem('adminUser', JSON.stringify(updatedUser));
    setUser(updatedUser);
    return response.data;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};