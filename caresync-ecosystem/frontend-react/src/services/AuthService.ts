import axios from 'axios';

const API_URL = 'http://localhost:8080/api/auth/';

export const login = (email: string, password: string) => {
  return axios.post(API_URL + 'signin', { email, password }).then((response) => {
    if (response.data.token) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  });
};

export const logout = () => {
  localStorage.removeItem('user');
};

export const register = (name: string, email: string, password: string, role: string, licenseNumber?: string) => {
  return axios.post(API_URL + 'signup', {
    name,
    email,
    password,
    role,
    licenseNumber
  });
};

export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};
