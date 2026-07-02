import api from './axios';

export const getAvailableSlots = (doctorId, date) =>
  api.get(`/available-slots/${doctorId}`, { params: { date } });

export const createAppointment = (data) =>
  api.post('/appointment', data);

export const getClientAppointments = (page = 1) =>
  api.get('/appointment/client', { params: { page } });

export const getDoctorAppointments = (page = 1) =>
  api.get('/appointment/doctor', { params: { page } });

export const cancelClientAppointment = (id) =>
  api.patch(`/appointment/client/cancel/${id}`);

export const cancelDoctorAppointments = (appointmentsIds, doctorMessage) =>
  api.patch('/appointment/doctor/cancel', { appointmentsIds, doctorMessage });

export const updateAppointmentStatus = (id, status, message = '') =>
  api.patch(`/appointment/${id}/status`, { status, message });
 
