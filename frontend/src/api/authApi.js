import api from './axios';

export const registerClient = (data) =>
  api.post('/auth/register', data);

export const registerDoctor = (data) =>
  api.post('/auth/register/doctor', data);

export const login = (data) =>
  api.post('/auth/login', data);

export const logout = () =>
  api.post('/auth/logout');

export const getMe = () =>
  api.get('/user/me');

export const updateProfileImage = (data) =>
  api.patch('/user/profile', data);
