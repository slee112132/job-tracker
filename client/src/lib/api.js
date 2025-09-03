import axios from 'axios';

const base = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5050'}/api`;
export const api = axios.create({
  baseURL: base,
  withCredentials: false,
  timeout: 15000,
});

console.log('API baseURL =', base);

api.interceptors.response.use(
  r => r,
  err => {
    console.error('API error:', err?.response?.status, err?.response?.data || err.message);
    return Promise.reject(err);
  }
);
