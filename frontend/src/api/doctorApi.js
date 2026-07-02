import api from './axios';

export const getDoctors = (page = 1) =>
  api.get('/doctor', { params: { page } });

export const getDoctor = (id) =>
  api.get(`/doctor/${id}`);

export const getDoctorProfile = () =>
  api.get('/doctor/profile');

export const getSchedule = () =>
  api.get('/schedule');

export const createSchedule = (data) =>
  api.post('/schedule', data);

export const updateSchedule = (data) =>
  api.patch('/schedule', data);

export const forceUpdateSchedule = (data) =>
  api.patch('/schedule/force', data);
