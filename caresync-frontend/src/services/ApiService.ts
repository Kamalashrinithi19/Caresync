import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

const springApiUrl = import.meta.env.VITE_API_BASE_URL_SPRING || import.meta.env.VITE_API_BASE_URL;
const flaskApiUrl = import.meta.env.VITE_API_BASE_URL_FLASK || import.meta.env.VITE_ML_API_BASE_URL;

if (import.meta.env.PROD && !springApiUrl) {
  throw new Error('VITE_API_BASE_URL_SPRING must be set for production builds');
}

if (import.meta.env.PROD && !flaskApiUrl) {
  throw new Error('VITE_API_BASE_URL_FLASK must be set for production builds');
}

export const API_BASE_URL = springApiUrl || 'http://localhost:8080/api';
export const FLASK_API_BASE_URL = flaskApiUrl || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor for JWT
api.interceptors.request.use(
  (config) => {
    const { user } = useAuthStore.getState();
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for handling Auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const flaskApi = axios.create({
  baseURL: FLASK_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
