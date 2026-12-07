import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('briefready_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (
        !currentPath.startsWith('/login') &&
        !currentPath.startsWith('/signup') &&
        currentPath !== '/' &&
        !currentPath.startsWith('/demo') &&
        !currentPath.startsWith('/shared')
      ) {
        localStorage.removeItem('briefready_token');
        localStorage.removeItem('briefready_user');
      }
    }
    return Promise.reject(err);
  }
);

export function extractErrorMessage(err, fallback = 'Something went wrong.') {
  return (
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    err?.message ||
    fallback
  );
}
