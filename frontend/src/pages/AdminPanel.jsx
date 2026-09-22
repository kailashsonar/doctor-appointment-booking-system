import { useCallback, useEffect, useState } from 'react';
import {
  approveDoctor,
  blockDoctor,
  deleteAdminUser,
  getAdminAnalytics,
  getAdminAppointments,
  getAdminDoctors,
  getAdminUsers,
  rejectDoctor,
} from '../api/adminApi';

const statusColor = {
  confirmed: 'bg-teal-50 text-teal-700',
  requested: 'bg-indigo-50 text-indigo-700',
  completed: 'bg-green-50 text-green-700',
  doctor_cancelled: 'bg-red-50 text-red-700',
  client_cancelled: 'bg-amber-50 text-amber-700',
};

const Pagination = ({ currentPage, totalPages, onPageChange }) => (
  <div className="mt-4 flex flex-wrap items-center gap-2">
    <button
      type="button"
      onClick={() => onPageChange(currentPage - 1)}
      disabled={currentPage === 1}
      className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Previous
    </button>
    {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
      <button
        key={page}
        type="button"
        onClick={() => onPageChange(page)}
        aria-current={page === currentPage ? 'page' : undefined}
        className={`rounded-md border px-3 py-1.5 text-sm ${page === currentPage ? 'border-gray-950 bg-gray-950 text-white' : 'border-gray-300 text-gray-700'}`}
      >
        {page}
      </button>
    ))}
    <button
      type="button"
      onClick={() => onPageChange(currentPage + 1)}
      disabled={currentPage === totalPages}
      className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      Next
    </button>
  </div>
);

const AdminPanel = () => {
  const [analytics, setAnalytics] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctorFilter, setDoctorFilter] = useState('');
  const [userFilter, setUserFilter] = useState('CLIENT');
  const [doctorPage, setDoctorPage] = useState(1);
  const [appointmentPage, setAppointmentPage] = useState(1);
  const [userPage, setUserPage] = useState(1);
  const [doctorTotalPages, setDoctorTotalPages] = useState(1);
  const [appointmentTotalPages, setAppointmentTotalPages] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAdminData = useCallback(async () => {
    try {
      const [analyticsRes, doctorsRes, appointmentsRes, usersRes] = await Promise.all([
        getAdminAnalytics(),
        getAdminDoctors(doctorPage, doctorFilter),
        getAdminAppointments(appointmentPage),
        getAdminUsers(userPage, userFilter),
      ]);
      setAnalytics(analyticsRes.data.data);
      setDoctors(doctorsRes.data.data || []);
      setAppointments(appointmentsRes.data.data || []);
      setUsers(usersRes.data.data || []);
      setDoctorTotalPages(doctorsRes.data.totalPages || 1);
      setAppointmentTotalPages(appointmentsRes.data.totalPages || 1);
      setUserTotalPages(usersRes.data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin panel.');
    } finally {
      setLoading(false);
    }
  }, [appointmentPage, doctorFilter, doctorPage, userFilter, userPage]);

  useEffect(() => {
    // Loading remote data is the synchronization this effect owns.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAdminData();
  }, [loadAdminData]);

  const runAction = async (action, successText) => {
    setMessage('');
    setError('');
    try {
      await action();
      setMessage(successText);
      await loadAdminData();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };

  if (loading) return <p className="text-center text-gray-600">Loading admin panel...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-950">Admin Panel</h1>
        <p className="mt-1 text-sm text-gray-500">Manage doctor approvals, accounts, appointments, and platform health.</p>
      </div>

      {error && <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {message && <div className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{message}</div>}

      {analytics && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Users', analytics.users],
            ['Doctors', analytics.approvedDoctors],
            ['Pending', analytics.pendingDoctors],
            ['Blocked', analytics.blockedUsers],
            ['Appointments', analytics.totalAppointments],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md border border-gray-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase text-gray-500">{label}</p>
              <p className="mt-2 text-2xl font-bold text-gray-950">{value}</p>
            </div>
          ))}
        </div>
      )}

      <section className="rounded-md border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-950">Doctors</h2>
          <select value={doctorFilter} onChange={(e) => { setDoctorFilter(e.target.value); setDoctorPage(1); }} className="rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {doctors.map((doctor) => (
            <div key={doctor._id} className="rounded-md border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-gray-950">{doctor.userId?.username}</p>
                  <p className="text-sm text-gray-600">{doctor.specialization} - {doctor.location}</p>
                  <p className="mt-1 text-xs uppercase text-gray-500">{doctor.approvalStatus}{doctor.isBlocked ? ' / blocked' : ''}</p>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  {doctor.approvalStatus !== 'approved' && (
                    <button onClick={() => runAction(() => approveDoctor(doctor._id), 'Doctor approved.')} className="rounded-md bg-green-600 px-3 py-1.5 text-sm text-white">Approve</button>
                  )}
                  {doctor.approvalStatus !== 'rejected' && (
                    <button onClick={() => runAction(() => rejectDoctor(doctor._id), 'Doctor rejected.')} className="rounded-md border border-amber-300 px-3 py-1.5 text-sm text-amber-700">Reject</button>
                  )}
                  <button onClick={() => runAction(() => blockDoctor(doctor._id, !doctor.isBlocked), doctor.isBlocked ? 'Doctor unblocked.' : 'Doctor blocked.')} className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700">
                    {doctor.isBlocked ? 'Unblock' : 'Block'}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {doctors.length === 0 && <p className="text-sm text-gray-500">No doctors found.</p>}
        </div>
        <Pagination currentPage={doctorPage} totalPages={doctorTotalPages} onPageChange={setDoctorPage} />
      </section>

      <section className="rounded-md border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-950">Recent Appointments</h2>
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <div key={appointment._id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 p-3">
              <div>
                <p className="font-medium text-gray-950">
                  {appointment.clientId?.username || 'Patient'} with Dr. {appointment.doctorId?.userId?.username || 'Doctor'}
                </p>
                <p className="text-sm text-gray-600">{new Date(appointment.date).toLocaleDateString()} | {appointment.startTime} - {appointment.endTime}</p>
                {appointment.doctorMessage && (
                  <p className="text-sm text-gray-500 italic">Doctor message: "{appointment.doctorMessage}"</p>
                )}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColor[appointment.status] || 'bg-gray-100 text-gray-700'}`}>
                {appointment.status?.replace('_', ' ')}
              </span>
            </div>
          ))}
          {appointments.length === 0 && <p className="text-sm text-gray-500">No appointments yet.</p>}
        </div>
        <Pagination currentPage={appointmentPage} totalPages={appointmentTotalPages} onPageChange={setAppointmentPage} />
      </section>

      <section className="rounded-md border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-950">Accounts</h2>
          <select value={userFilter} onChange={(e) => { setUserFilter(e.target.value); setUserPage(1); }} className="rounded-md border border-gray-300 px-3 py-2 text-sm">
            <option value="">All</option>
            <option value="CLIENT">Patients</option>
            <option value="DOCTOR">Doctors</option>
            <option value="ADMIN">Admins</option>
          </select>
        </div>
        <div className="space-y-3">
          {users.map((user) => (
            <div key={user._id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gray-200 p-3">
              <div>
                <p className="font-medium text-gray-950">{user.username}</p>
                <p className="text-sm text-gray-600">{user.email} | {user.role}{user.isBlocked ? ' | blocked' : ''}</p>
              </div>
              {user.role !== 'ADMIN' && (
                <button onClick={() => runAction(() => deleteAdminUser(user._id), 'Account deleted.')} className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700">
                  Delete
                </button>
              )}
            </div>
          ))}
          {users.length === 0 && <p className="text-sm text-gray-500">No accounts found.</p>}
        </div>
        <Pagination currentPage={userPage} totalPages={userTotalPages} onPageChange={setUserPage} />
      </section>
    </div>
  );
};

export default AdminPanel;
