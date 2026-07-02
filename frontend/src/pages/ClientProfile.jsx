import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMe } from '../api/authApi';
import { getClientAppointments, cancelClientAppointment } from '../api/appointmentApi';
import ProfileImageEditor from '../components/ProfileImageEditor';

// Returns true only when status is active and appointment is >= 2 days away
// (mirrors the backend validation in appointmentCancelClient)
const canCancel = (appointment) => {
  if (!['confirmed', 'requested'].includes(appointment.status)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const apptDate = new Date(appointment.date);
  apptDate.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((apptDate - today) / (1000 * 60 * 60 * 24));
  return diffDays >= 2;
};

const statusLabel = (status) => {
  switch (status) {
    case 'confirmed': return { label: 'Confirmed', color: '#1d4ed8' };
    case 'requested': return { label: 'Requested', color: '#4f46e5' };
    case 'completed': return { label: 'Completed', color: '#15803d' };
    case 'doctor_cancelled': return { label: 'Cancelled by Doctor', color: '#b91c1c' };
    case 'client_cancelled': return { label: 'Cancelled by You', color: '#92400e' };
    default: return { label: status, color: '#374151' };
  }
};

const ClientProfile = () => {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelMessages, setCancelMessages] = useState({}); // { appointmentId: { type: 'success'|'error', text } }

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const [loadingPage, setLoadingPage] = useState(false);

  const fetchAppointments = async (page = 1) => {
    setLoadingPage(true);
    try {
      const res = await getClientAppointments(page);
      setAppointments(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalAppointments(res.data.totalAppointments || 0);
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, appointmentsRes] = await Promise.all([
          getMe(),
          getClientAppointments(1),
        ]);
        setUser(userRes.data.data);
        setAppointments(appointmentsRes.data.data || []);
        setTotalPages(appointmentsRes.data.totalPages || 1);
        setTotalAppointments(appointmentsRes.data.totalAppointments || 0);
        setCurrentPage(1);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCancel = async (appointmentId) => {
    setCancellingId(appointmentId);
    setCancelMessages((prev) => ({ ...prev, [appointmentId]: null }));

    try {
      const res = await cancelClientAppointment(appointmentId);
      setCancelMessages((prev) => ({
        ...prev,
        [appointmentId]: { type: 'success', text: res.data.message || 'Appointment cancelled.' },
      }));
      // Refresh current page so status updates immediately
      await fetchAppointments(currentPage);
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not cancel appointment.';
      setCancelMessages((prev) => ({
        ...prev,
        [appointmentId]: { type: 'error', text: msg },
      }));
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return <p className="text-center text-gray-600">Loading profile…</p>;
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 px-4 py-3 text-red-700">{error}</div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ── User info ── */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <ProfileImageEditor user={user} onUpdated={setUser} />

          <div className="flex-1">
            <h1 className="mb-4 text-2xl font-bold text-gray-900">Patient Profile</h1>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-gray-500">Username</dt>
                <dd className="font-medium text-gray-900">{user?.username}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Email</dt>
                <dd className="font-medium text-gray-900">{user?.email}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Role</dt>
                <dd className="font-medium text-gray-900">{user?.role}</dd>
              </div>
            </dl>
            <Link
              to="/doctors"
              className="mt-6 inline-block rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
            >
              Book an Appointment
            </Link>
          </div>
        </div>
      </div>

      {/* ── Appointments ── */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-xl font-semibold text-gray-900">My Appointments</h2>
          {totalAppointments > 0 && (
            <span className="text-sm text-gray-500">
              Total: {totalAppointments} appointment{totalAppointments !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {loadingPage ? (
          <p className="text-gray-600">Loading appointments…</p>
        ) : appointments.length === 0 ? (
          <p className="text-gray-600">No appointments yet.</p>
        ) : (
          <>
            <div className="space-y-3">
              {appointments.map((appointment) => {
                const { label, color } = statusLabel(appointment.status);
                const cancellable = canCancel(appointment);
                const isCancelling = cancellingId === appointment._id;
                const msg = cancelMessages[appointment._id];

                return (
                  <div
                    key={appointment._id}
                    className="rounded-md border border-gray-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">
                          {new Date(appointment.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                        <p className="text-sm text-gray-600">
                          {appointment.startTime} – {appointment.endTime}
                        </p>
                        {appointment.clientMessage && (
                          <p className="mt-1 text-sm text-gray-700">
                            Your note: "{appointment.clientMessage}"
                          </p>
                        )}
                        {appointment.doctorMessage && (
                          <p className="mt-1 text-sm text-gray-500 italic">
                            Doctor's message: "{appointment.doctorMessage}"
                          </p>
                        )}
                        <p className="mt-1 text-xs font-semibold uppercase" style={{ color }}>
                          {label}
                        </p>
                        {/* Per-appointment feedback */}
                        {msg && (
                          <p
                            className="mt-1 text-xs"
                            style={{ color: msg.type === 'success' ? '#15803d' : '#b91c1c' }}
                          >
                            {msg.text}
                          </p>
                        )}
                      </div>

                      {/* Cancel button — only when cancellable */}
                      {cancellable && (
                        <button
                          type="button"
                          onClick={() => handleCancel(appointment._id)}
                          disabled={isCancelling}
                          className="shrink-0 rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {isCancelling ? 'Cancelling…' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── Pagination controls ── */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => fetchAppointments(currentPage - 1)}
                  disabled={currentPage <= 1 || loadingPage}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ← Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => fetchAppointments(currentPage + 1)}
                  disabled={currentPage >= totalPages || loadingPage}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ClientProfile;
