import api from './axios';

export const getAdminAnalytics = () =>
  api.get('/admin/analytics');

export const getAdminDoctors = (page = 1, status = '') =>
  api.get('/admin/doctors', { params: { page, ...(status ? { status } : {}) } });

export const approveDoctor = (id) =>
  api.patch(`/admin/doctors/${id}/approve`);

export const rejectDoctor = (id) =>
  api.patch(`/admin/doctors/${id}/reject`);

export const blockDoctor = (id, blocked) =>
  api.patch(`/admin/doctors/${id}/block`, { blocked });

export const getAdminAppointments = (page = 1) =>
  api.get('/admin/appointments', { params: { page } });

export const getAdminUsers = (page = 1, role = '') =>
  api.get('/admin/users', { params: { page, ...(role ? { role } : {}) } });

export const deleteAdminUser = (id) =>
  api.delete(`/admin/users/${id}`);
