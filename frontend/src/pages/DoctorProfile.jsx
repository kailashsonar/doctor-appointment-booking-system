import { useEffect, useState } from 'react'; 
import {
  getDoctorProfile,
  getSchedule,
  createSchedule,
  updateSchedule,
  forceUpdateSchedule,
} from '../api/doctorApi';
import { getDoctorAppointments, cancelDoctorAppointments, updateAppointmentStatus } from '../api/appointmentApi';
import ProfileImageEditor from '../components/ProfileImageEditor';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const canCompleteAppointment = (appointment) => {
  const now = new Date();
  const appointmentDate = new Date(appointment.date);
  const [hours, minutes] = appointment.endTime.split(':').map(Number);
  appointmentDate.setHours(hours, minutes, 0, 0);
  return now >= appointmentDate;
};

const defaultCreateForm = {
  startTime: '09:00',
  endTime: '17:00',
  duration: 60,
  interval: 30,
  breakStartTime: '13:00',
  breakEndTime: '14:00',
  availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', "Saturday"],
};

// Validate the create-schedule form (all fields editable)
const validateCreateForm = (form) => {
  if (!form.startTime || !form.endTime) return 'Start time and end time are required.';
  if (form.startTime >= form.endTime) return 'End time must be greater than start time.';
  if (!form.duration || Number(form.duration) <= 0) return 'Slot duration must be greater than 0.';
  if (form.interval === '' || Number(form.interval) < 0) return 'Interval must be 0 or greater.';
  if (!Array.isArray(form.availableDays) || form.availableDays.length === 0)
    return 'Select at least one available day.';
  if ((form.breakStartTime && !form.breakEndTime) || (!form.breakStartTime && form.breakEndTime))
    return 'Both break start and break end are required.';
  if (form.breakStartTime && form.breakEndTime) {
    if (form.breakStartTime >= form.breakEndTime)
      return 'Break end time must be greater than break start time.';
    if (form.breakStartTime < form.startTime || form.breakEndTime > form.endTime)
      return 'Break time must be within working hours.';
  }
  return '';
};

// Validate the update-schedule form (only startTime, endTime, availableDays editable)
const validateUpdateForm = (form) => {
  if (!form.startTime || !form.endTime) return 'Start time and end time are required.';
  if (form.startTime >= form.endTime) return 'End time must be greater than start time.';
  if (!Array.isArray(form.availableDays) || form.availableDays.length === 0)
    return 'Select at least one available day.';
  return '';
};

// Returns true if appointment can show a cancel button:
// status must be active and the appointment date must be >= 2 days from today
const canCancelAppointment = (appointment) => {
  if (!['confirmed', 'requested'].includes(appointment.status)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const apptDate = new Date(appointment.date);
  apptDate.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((apptDate - today) / (1000 * 60 * 60 * 24));
  return diffDays >= 2;
};

// ─── Conflict Modal ───────────────────────────────────────────────────────────

const ConflictModal = ({ conflictData, schedulePayload, onSuccess, onKeepCurrent }) => {
  const [step, setStep] = useState('view'); // 'view' | 'cancel'
  const [doctorMessage, setDoctorMessage] = useState('');
  const [messageError, setMessageError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { totalAppointments, appointments } = conflictData;

  const handleCancelAndUpdate = async () => {
    if (!doctorMessage.trim()) {
      setMessageError('A message to patients is required.');
      return;
    }
    setMessageError('');
    setSubmitting(true);
    setError('');

    try {
      const ids = appointments.map((a) => a._id);

      // Step 1: Cancel all conflicting appointments with the doctor's message
      await cancelDoctorAppointments(ids, doctorMessage.trim());

      // Step 2: Force-update the schedule (no conflict check)
      const forceRes = await forceUpdateSchedule(schedulePayload);
      onSuccess(forceRes.data.data, 'Schedule updated and conflicting appointments cancelled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '8px',
          padding: '1.5rem',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 4px 24px rgba(0,0,0,0.18)',
        }}
      >
        {/* Header */}
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.2rem', color: '#b91c1c' }}>
          ⚠ Schedule Conflict Detected
        </h2>
        <p style={{ margin: '0 0 1rem', color: '#555', fontSize: '0.9rem' }}>
          Updating this schedule would affect{' '}
          <strong>{totalAppointments}</strong> already-booked appointment{totalAppointments !== 1 ? 's' : ''}.
        </p>

        {/* Appointment List */}
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginBottom: '1rem' }}>
          {appointments.map((appt) => (
            <div
              key={appt._id}
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                padding: '0.75rem',
                marginBottom: '0.5rem',
                background: '#fafafa',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.25rem' }}>
                <span style={{ fontWeight: 600, color: '#111' }}>
                  {formatDate(appt.date)}
                </span>
                <span
                  style={{
                    fontSize: '0.8rem',
                    background: '#fef3c7',
                    color: '#92400e',
                    borderRadius: '4px',
                    padding: '2px 8px',
                  }}
                >
                  {appt.weekDay}
                </span>
              </div>
              <div style={{ marginTop: '0.25rem', color: '#374151', fontSize: '0.875rem' }}>
                🕐 {appt.startTime} – {appt.endTime}
              </div>
              {appt.clientMessage && (
                <div style={{ marginTop: '0.25rem', color: '#6b7280', fontSize: '0.8rem' }}>
                  Patient note: "{appt.clientMessage}"
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Cancel-and-update step */}
        {step === 'cancel' && (
          <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem', marginBottom: '1rem' }}>
            <label
              htmlFor="doctorMessage"
              style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', color: '#111' }}
            >
              Message to patients <span style={{ color: '#b91c1c' }}>*</span>
            </label>
            <textarea
              id="doctorMessage"
              rows={3}
              value={doctorMessage}
              onChange={(e) => {
                setDoctorMessage(e.target.value);
                if (messageError) setMessageError('');
              }}
              placeholder="Explain why their appointment is being cancelled…"
              style={{
                width: '100%',
                border: messageError ? '1px solid #b91c1c' : '1px solid #d1d5db',
                borderRadius: '6px',
                padding: '0.5rem 0.75rem',
                fontSize: '0.875rem',
                resize: 'vertical',
                boxSizing: 'border-box',
                fontFamily: 'inherit',
              }}
            />
            {messageError && (
              <p style={{ margin: '0.3rem 0 0', color: '#b91c1c', fontSize: '0.8rem' }}>{messageError}</p>
            )}
          </div>
        )}

        {/* API error */}
        {error && (
          <div
            style={{
              background: '#fee2e2',
              border: '1px solid #fca5a5',
              borderRadius: '6px',
              padding: '0.6rem 0.8rem',
              marginBottom: '1rem',
              color: '#7f1d1d',
              fontSize: '0.875rem',
            }}
          >
            {error}
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {/* Keep current schedule */}
          <button
            type="button"
            onClick={onKeepCurrent}
            disabled={submitting}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              background: '#fff',
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontSize: '0.875rem',
              color: '#374151',
            }}
          >
            Keep Current Schedule
          </button>

          {/* Cancel & Update */}
          {step === 'view' ? (
            <button
              type="button"
              onClick={() => setStep('cancel')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: '#b91c1c',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
            >
              Proceed to Cancel & Update
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCancelAndUpdate}
              disabled={submitting}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: submitting ? '#9ca3af' : '#b91c1c',
                color: '#fff',
                cursor: submitting ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
              }}
            >
              {submitting ? 'Processing…' : 'Yes, Cancel & Update Schedule'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const DoctorProfile = () => {
  const [profile, setProfile] = useState(null);
  const [schedule, setSchedule] = useState(null); // null = no schedule yet
  const [scheduleForm, setScheduleForm] = useState(defaultCreateForm);
  const [appointments, setAppointments] = useState([]);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingSchedule, setSavingSchedule] = useState(false);


  // Conflict modal state
  const [conflictData, setConflictData] = useState(null); // { totalAppointments, appointments }
  const [pendingPayload, setPendingPayload] = useState(null); // schedule payload that caused conflict

  const [cancelError, setCancelError] = useState('');
  const [cancelSuccess, setCancelSuccess] = useState('');
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);
  const [cancelModalAppointment, setCancelModalAppointment] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelReasonError, setCancelReasonError] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAppointmentCount, setTotalAppointmentCount] = useState(0);
  const [loadingPage, setLoadingPage] = useState(false);

  // ── Data loading ────────────────────────────────────────────────────────────

  const fetchAppointments = async (page = 1) => {
    setLoadingPage(true);
    try {
      const res = await getDoctorAppointments(page);
      setAppointments(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setTotalAppointmentCount(res.data.totalAppointments || 0);
      setCurrentPage(page);
    } catch {
      // silent – appointments are non-critical
    } finally {
      setLoadingPage(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes] = await Promise.all([getDoctorProfile()]);
        setProfile(profileRes.data.data);

        // Appointments (non-blocking)
        await fetchAppointments();

        // Schedule — 404 means none yet, which is fine
        try {
          const scheduleRes = await getSchedule();
          const s = scheduleRes.data.data;
          setSchedule(s);
          setScheduleForm({
            startTime: s.startTime,
            endTime: s.endTime,
            duration: s.duration,
            interval: s.interval,
            breakStartTime: s.breakStartTime || '',
            breakEndTime: s.breakEndTime || '',
            availableDays: s.availableDays || [],
          });
        } catch (schedErr) {
          if (schedErr.response?.status === 404) {
            setSchedule(null); // no schedule yet — show create form
          } else {
            throw schedErr;
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctor profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ── Form handlers ───────────────────────────────────────────────────────────

  const handleScheduleChange = (e) => {
    const { name, value } = e.target;
    setScheduleForm((prev) => ({
      ...prev,
      [name]: name === 'duration' || name === 'interval' ? Number(value) : value,
    }));
  };

  const toggleDay = (day) => {
    // Only allow toggling days in create mode; update mode is also allowed
    setScheduleForm((prev) => ({
      ...prev,
      availableDays: prev.availableDays.includes(day)
        ? prev.availableDays.filter((d) => d !== day)
        : [...prev.availableDays, day],
    }));
  };

  // ── Schedule submit ─────────────────────────────────────────────────────────

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!schedule) {
      // ── CREATE ──
      const validationError = validateCreateForm(scheduleForm);
      if (validationError) { setError(validationError); return; }

      const payload = {
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        duration: Number(scheduleForm.duration),
        interval: Number(scheduleForm.interval),
        breakStartTime: scheduleForm.breakStartTime || undefined,
        breakEndTime: scheduleForm.breakEndTime || undefined,
        availableDays: scheduleForm.availableDays,
      };

      setSavingSchedule(true);
      try {
        const res = await createSchedule(payload);
        setSchedule(res.data.data);
        setSuccess(res.data.message || 'Schedule created successfully.');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to create schedule.');
      } finally {
        setSavingSchedule(false);
      }
    } else {
      // ── UPDATE ──
      const validationError = validateUpdateForm(scheduleForm);
      if (validationError) { setError(validationError); return; }

      const payload = {
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        availableDays: scheduleForm.availableDays,
      };

      setSavingSchedule(true);
      try {
        const res = await updateSchedule(payload);
        setSchedule(res.data.data);
        setSuccess(res.data.message || 'Schedule updated successfully.');
      } catch (err) {
        const data = err.response?.data;
        if (data?.hasConflicts) {
          // Show conflict modal — store the payload so force-update can reuse it
          setConflictData({ totalAppointments: data.totalAppointments, appointments: data.appointments });
          setPendingPayload(payload);
        } else {
          setError(data?.message || 'Failed to update schedule.');
        }
      } finally {
        setSavingSchedule(false);
      }
    }
  };

  const handleStatusUpdate = async (appointmentId, status) => {
    setStatusUpdatingId(appointmentId);
    setCancelError('');
    setCancelSuccess('');

    try {
      await updateAppointmentStatus(appointmentId, status);
      setCancelSuccess('Appointment status updated.');
      await fetchAppointments(currentPage);
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Could not update appointment status.');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const openCancelModal = (appointment) => {
    setCancelModalAppointment(appointment);
    setCancelReason('');
    setCancelReasonError('');
  };

  const closeCancelModal = () => {
    setCancelModalAppointment(null);
    setCancelReason('');
    setCancelReasonError('');
  };

  const confirmDoctorCancel = async () => {
    if (!cancelModalAppointment) return;
    if (!cancelReason.trim()) {
      setCancelReasonError('Cancellation message is required.');
      return;
    }

    setStatusUpdatingId(cancelModalAppointment._id);
    setCancelError('');
    setCancelSuccess('');
    setCancelReasonError('');

    try {
      await cancelDoctorAppointments([cancelModalAppointment._id], cancelReason.trim());
      setCancelSuccess('Appointment cancelled.');
      closeCancelModal();
      await fetchAppointments(currentPage);
    } catch (err) {
      setCancelError(err.response?.data?.message || 'Could not cancel appointment.');
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // ── Conflict modal callbacks ─────────────────────────────────────────────────

  // Re-fetch schedule and reset form to saved state, then close modal
  const handleKeepCurrent = async () => {
    try {
      const scheduleRes = await getSchedule();
      const s = scheduleRes.data.data;
      setSchedule(s);
      setScheduleForm({
        startTime: s.startTime,
        endTime: s.endTime,
        duration: s.duration,
        interval: s.interval,
        breakStartTime: s.breakStartTime || '',
        breakEndTime: s.breakEndTime || '',
        availableDays: s.availableDays || [],
      });
    } catch {
      // If fetch fails, just close — form keeps whatever was there
    } finally {
      setConflictData(null);
      setPendingPayload(null);
    }
  };

  const handleConflictSuccess = async (updatedSchedule, msg) => {
    setSchedule(updatedSchedule);
    setSuccess(msg);
    setConflictData(null);
    setPendingPayload(null);
    fetchAppointments(); // refresh appointment list

    // Re-fetch schedule from server to ensure form reflects the latest saved state
    try {
      const scheduleRes = await getSchedule();
      const s = scheduleRes.data.data;
      setSchedule(s);
      setScheduleForm({
        startTime: s.startTime,
        endTime: s.endTime,
        duration: s.duration,
        interval: s.interval,
        breakStartTime: s.breakStartTime || '',
        breakEndTime: s.breakEndTime || '',
        availableDays: s.availableDays || [],
      });
    } catch {
      // If refetch fails, keep the optimistic update from the response
    }
  };

  // ── Loading ─────────────────────────────────────────────────────────────────

  if (loading) {
    return <p style={{ textAlign: 'center', color: '#6b7280', marginTop: '2rem' }}>Loading profile…</p>;
  }

  const hasSchedule = Boolean(schedule);
  const isApprovedDoctor = profile?.approvalStatus === 'approved' && !profile?.isBlocked;

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-8">
      {/* Conflict modal */}
      {conflictData && (
        <ConflictModal
          conflictData={conflictData}
          schedulePayload={pendingPayload}
          onKeepCurrent={handleKeepCurrent}
          onSuccess={handleConflictSuccess}
        />
      )}
      {cancelModalAppointment && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-900">Cancel appointment</h3>
            <p className="mt-1 text-sm text-gray-600">
              Send a message to the patient explaining the cancellation.
            </p>
            <textarea
              rows={4}
              value={cancelReason}
              onChange={(e) => {
                setCancelReason(e.target.value);
                if (cancelReasonError) setCancelReasonError('');
              }}
              placeholder="Type cancellation reason..."
              className={`mt-3 w-full rounded-md border px-3 py-2 text-sm focus:outline-none ${
                cancelReasonError ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {cancelReasonError && <p className="mt-1 text-xs text-red-700">{cancelReasonError}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeCancelModal}
                disabled={statusUpdatingId === cancelModalAppointment._id}
                className="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700 disabled:opacity-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={confirmDoctorCancel}
                disabled={statusUpdatingId === cancelModalAppointment._id}
                className="rounded-md bg-red-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
              >
                {statusUpdatingId === cancelModalAppointment._id ? 'Cancelling...' : 'Confirm cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Global messages ── */}
      {error && (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>
      )}

      {/* ── Profile card ── */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start mb-6">
          <ProfileImageEditor
            user={profile}
            onUpdated={(user) => setProfile((current) => ({ ...current, ...user }))}
          />
          
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{profile?.username}</h1>
            <p className="text-teal-600">{profile?.specialization}</p>
            <p className="text-gray-600">{profile?.location}</p>
            <p className="mt-2 text-sm text-gray-500">{profile?.email}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                profile?.approvalStatus === 'approved'
                  ? 'bg-green-50 text-green-700'
                  : profile?.approvalStatus === 'rejected'
                  ? 'bg-red-50 text-red-700'
                  : 'bg-amber-50 text-amber-700'
              }`}>
                {profile?.approvalStatus === 'approved' ? 'Approved' : profile?.approvalStatus === 'rejected' ? 'Rejected' : 'Pending approval'}
              </span>
              {profile?.isBlocked && (
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                  Blocked
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Schedule section ── */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <h2 className="mb-1 text-xl font-semibold text-gray-900">
          {hasSchedule ? 'Update Schedule' : 'Create Schedule'}
        </h2>
        {hasSchedule && (
          <p className="mb-4 text-sm text-gray-500">
            Only <strong>Start Time</strong>, <strong>End Time</strong>, and{' '}
            <strong>Available Days</strong> can be changed after initial setup.
          </p>
        )}
        {!isApprovedDoctor && (
          <div className="mb-4 rounded-md bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Schedule management is available after admin approval and while your account is active.
          </div>
        )}

        <form onSubmit={handleScheduleSubmit} className="grid gap-4 sm:grid-cols-2">

          {/* Start Time */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Start Time</label>
            <input
              name="startTime"
              type="time"
              required
              value={scheduleForm.startTime}
              onChange={handleScheduleChange}
              disabled={!isApprovedDoctor}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </div>

          {/* End Time */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">End Time</label>
            <input
              name="endTime"
              type="time"
              required
              value={scheduleForm.endTime}
              onChange={handleScheduleChange}
              disabled={!isApprovedDoctor}
              className="w-full rounded-md border border-gray-300 px-3 py-2"
            />
          </div>

          {/* Slot Duration — read-only once schedule exists */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Slot Duration (min)
              {hasSchedule && (
                <span className="ml-2 text-xs text-gray-400">(read-only)</span>
              )}
            </label>
            <input
              name="duration"
              type="number"
              min="1"
              required={!hasSchedule}
              value={scheduleForm.duration}
              onChange={handleScheduleChange}
              disabled={hasSchedule || !isApprovedDoctor}
              className={`w-full rounded-md border px-3 py-2 ${
                hasSchedule
                  ? 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'
                  : 'border-gray-300'
              }`}
            />
          </div>

          {/* Interval — read-only once schedule exists */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Interval (min)
              {hasSchedule && (
                <span className="ml-2 text-xs text-gray-400">(read-only)</span>
              )}
            </label>
            <input
              name="interval"
              type="number"
              min="0"
              required={!hasSchedule}
              value={scheduleForm.interval}
              onChange={handleScheduleChange}
              disabled={hasSchedule || !isApprovedDoctor}
              className={`w-full rounded-md border px-3 py-2 ${
                hasSchedule
                  ? 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'
                  : 'border-gray-300'
              }`}
            />
          </div>

          {/* Break Start — read-only once schedule exists */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Break Start
              {hasSchedule && (
                <span className="ml-2 text-xs text-gray-400">(read-only)</span>
              )}
            </label>
            <input
              name="breakStartTime"
              type="time"
              value={scheduleForm.breakStartTime}
              onChange={handleScheduleChange}
              disabled={hasSchedule || !isApprovedDoctor}
              className={`w-full rounded-md border px-3 py-2 ${
                hasSchedule
                  ? 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'
                  : 'border-gray-300'
              }`}
            />
          </div>

          {/* Break End — read-only once schedule exists */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Break End
              {hasSchedule && (
                <span className="ml-2 text-xs text-gray-400">(read-only)</span>
              )}
            </label>
            <input
              name="breakEndTime"
              type="time"
              value={scheduleForm.breakEndTime}
              onChange={handleScheduleChange}
              disabled={hasSchedule || !isApprovedDoctor}
              className={`w-full rounded-md border px-3 py-2 ${
                hasSchedule
                  ? 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed'
                  : 'border-gray-300'
              }`}
            />
          </div>

          {/* Available Days */}
          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-medium text-gray-700">Available Days</p>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  disabled={!isApprovedDoctor}
                  className={`rounded-full px-3 py-1 text-sm ${
                    scheduleForm.availableDays.includes(day)
                      ? 'bg-teal-600 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={savingSchedule || !isApprovedDoctor}
              className="rounded-md bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
            >
              {savingSchedule ? 'Saving…' : hasSchedule ? 'Update Schedule' : 'Create Schedule'}
            </button>
          </div>
        </form>
      </div>

      {/* ── Appointments ── */}
      <div className="rounded-lg bg-white p-6 shadow-md">
        <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-xl font-semibold text-gray-900">Appointments</h2>
          {totalAppointmentCount > 0 && (
            <span className="text-sm text-gray-500">
              Total: {totalAppointmentCount} appointment{totalAppointmentCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {cancelError && (
          <div className="mb-3 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700">{cancelError}</div>
        )}
        {cancelSuccess && (
          <div className="mb-3 rounded-md bg-green-50 px-4 py-2 text-sm text-green-700">{cancelSuccess}</div>
        )}

        {loadingPage ? (
          <p className="text-gray-600">Loading appointments…</p>
        ) : appointments.length === 0 ? (
          <p className="text-gray-600">No appointments yet.</p>
        ) : (
          <>
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="rounded-md border border-gray-200 p-4"
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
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
                      <p className="mt-1 text-sm text-gray-700">{appointment.clientMessage}</p>
                      <p className="mt-1 text-xs uppercase">
                        <span
                          style={{
                            color:
                              ['confirmed', 'requested'].includes(appointment.status)
                                ? '#1d4ed8'
                                : appointment.status === 'completed'
                                ? '#15803d'
                                : '#b91c1c',
                          }}
                        >
                          {appointment.status?.replace('_', ' ')}
                        </span>
                      </p>
                    </div>
                    {['confirmed', 'requested'].includes(appointment.status) && (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(appointment._id, 'completed')}
                          disabled={statusUpdatingId === appointment._id || !canCompleteAppointment(appointment)}
                          className="rounded-md bg-green-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
                        >
                          Complete
                        </button>
                        {canCancelAppointment(appointment) && (
                          <button
                            type="button"
                            onClick={() => openCancelModal(appointment)}
                            disabled={statusUpdatingId === appointment._id}
                            className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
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

export default DoctorProfile;
