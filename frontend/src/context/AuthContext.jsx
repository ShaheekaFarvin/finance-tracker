import { useCallback, useState } from 'react';
import api from '../api';
import { AuthContext } from './useAuth';

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  // Restore the logged-in user after a page refresh
  const [user, setUser] = useState(readUser);

  const saveSession = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setUser(data.user);
  };

  const requestLoginOtp = async (email, password) => {
    const res = await api.post('/auth/login/send-otp', { email, password });
    return res.data;
  };

  const verifyLoginOtp = async (email, password, otp) => {
    const res = await api.post('/auth/login/verify-otp', { email, password, otp });
    saveSession(res.data);
  };

  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    saveSession(res.data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  // Keep the stored user in sync after the profile is edited
  const updateUser = useCallback((changes) => {
    setUser((current) => {
      const next = { ...current, ...changes };
      localStorage.setItem('user', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, requestLoginOtp, verifyLoginOtp, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}
