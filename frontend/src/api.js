import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach the JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token expired or invalid -> clear session and go to login
// (a wrong password on the login page is also 401, so we skip that one)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLogin = err.config?.url?.startsWith('/auth/login');
    if (err.response?.status === 401 && !isLogin) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Turn any error into a list of messages to show the user
export const getErrors = (err) =>
  err.response?.data?.errors || ['Cannot reach the server. Is the backend running?'];

export default api;