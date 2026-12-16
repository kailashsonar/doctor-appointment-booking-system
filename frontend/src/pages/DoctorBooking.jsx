import { useEffect, useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { getDoctors } from '../api/doctorApi';
import { getAvailableSlots, createAppointment } from '../api/appointmentApi';
import DoctorCard from '../components/DoctorCard';
import SlotButton from '../components/SlotButton';
import { useAuth } from '../context/authContext';

const formatDateForApi = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Returns the allowed booking date range:
 * Tomorrow through Tomorrow + 6 days.
 */
const getAllowedDateRange = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minDate = new Date(today);
  minDate.setDate(today.getDate() + 1); // Tomorrow

  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 7); // Tomorrow + 6 days = Today + 7

  return { minDate, maxDate };
};

/**
 * Returns true if a given calendar tile date should be DISABLED.
 * Sundays are always disabled; dates outside the allowed range are disabled.
 */
const isTileDisabled = ({ date, view }) => {
  if (view !== 'month') return false;

  // Disable Sundays
  if (date.getDay() === 0) return true;

  const { minDate, maxDate } = getAllowedDateRange();

  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  if (d < minDate || d > maxDate) return true;

  return false;
};

const getDefaultDate = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (tomorrow.getDay() === 0) {
    tomorrow.setDate(tomorrow.getDate() + 1);
  }
  return tomorrow;
};

const DoctorBooking = () => {
  const { user } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(getDefaultDate);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [message, setMessage] = useState('');
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isHoliday, setIsHoliday] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const { minDate, maxDate } = getAllowedDateRange();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const response = await getDoctors(currentPage);
        const doctorList = response.data.data || [];
        setDoctors(doctorList);
        setTotalPages(response.data.totalPages || 1);
        if (doctorList.length > 0) {
          setSelectedDoctor(doctorList[0]);
        } else {
          setSelectedDoctor(null);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, [currentPage]);

  useEffect(() => {
    if (!selectedDoctor) return;

    const fetchSlots = async () => {
      setLoadingSlots(true);
      setSelectedSlot(null);
      setError('');
      setIsHoliday(false);

      try {
        const response = await getAvailableSlots(
          selectedDoctor._id,
          formatDateForApi(selectedDate)
        );
        setSlots(response.data.availableSlots || []);
        setIsHoliday(Boolean(response.data.holiday));
      } catch (err) {
        setSlots([]);
        setError(err.response?.data?.message || 'Failed to load available slots.');
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchSlots();
  }, [selectedDoctor, selectedDate]);

  const handleBookAppointment = async () => {
    if (!user) {
      setError('Please login as a patient to book an appointment.');
      return;
    }

    if (user.role !== 'CLIENT') {
      setError('Only patients can book appointments.');
      return;
    }

    if (!selectedDoctor || !selectedSlot || !message.trim()) {
      setError('Doctor, date, time slot, and message are required.');
      return;
    }
    if (!selectedSlot.available) {
      setError('Selected slot is unavailable. Please choose another slot.');
      return;
    }

    setBooking(true);
    setError('');
    setSuccess('');

    try {
      const response = await createAppointment({
        doctorId: selectedDoctor._id,
        date: formatDateForApi(selectedDate),
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        message: message.trim(),
      });
      setSuccess(response.data.message || 'Appointment booked successfully.');
      setMessage('');
      setSelectedSlot(null);

      const slotsResponse = await getAvailableSlots(
        selectedDoctor._id,
        formatDateForApi(selectedDate)
      );
      setSlots(slotsResponse.data.availableSlots || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to book appointment.');
    } finally {
      setBooking(false);
    }
  };

  const doctorName = selectedDoctor?.userId?.username || 'Select a doctor';

  // Build a human-readable label for the allowed range
  const rangeLabel = (() => {
    const fmt = (d) =>
      d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return `Bookable: ${fmt(minDate)} – ${fmt(maxDate)}`;
  })();

  return (
    <div className="w-full min-w-0">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Book an Appointment</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>
      )}

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Doctors</h2>
          {loadingDoctors ? (
            <p className="text-gray-600">Loading doctors...</p>
          ) : doctors.length === 0 ? (
            <p className="text-gray-600">No doctors available.</p>
          ) : (
            <>
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                {doctors.map((doctor) => (
                  <DoctorCard
                    key={doctor._id}
                    doctor={doctor}
                    isSelected={selectedDoctor?._id === doctor._id}
                    onSelect={setSelectedDoctor}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1 || loadingDoctors}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Previous
                  </button>

                  <span className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage >= totalPages || loadingDoctors}
                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="min-w-0 rounded-lg bg-white p-4 shadow-md sm:p-6">
          {selectedDoctor ? (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {selectedDoctor.userId?.profileImg?.url ? (
                  <img
                    src={selectedDoctor.userId.profileImg.url}
                    alt={doctorName}
                    className="h-20 w-20 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-teal-100 text-xl font-semibold text-teal-700">
                    {doctorName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{doctorName}</h2>
                  <p className="text-teal-600">{selectedDoctor.specialization}</p>
                  <p className="text-gray-600">{selectedDoctor.location}</p>
                </div>
              </div>

              <div>
                <h3 className="mb-1 text-sm font-medium text-gray-700">Select Date</h3>
                {/* Booking range info */}
                <p className="mb-2 text-xs text-teal-600 font-medium">{rangeLabel}</p>
                <Calendar
                  onChange={setSelectedDate}
                  value={selectedDate}
                  minDate={minDate}
                  maxDate={maxDate}
                  tileDisabled={isTileDisabled}
                  tileClassName={({ date, view }) => {
                    if (view !== 'month') return null;
                    const classes = [];
                    if (date.getDay() === 0) classes.push('calendar-sunday');
                    return classes.join(' ') || null;
                  }}
                  className="mx-auto w-full min-w-0 max-w-full rounded-md border border-gray-200 sm:max-w-sm"
                />
              </div>

              <div>
                <h3 className="mb-3 text-sm font-medium text-gray-700">Available Slots</h3>
                {loadingSlots ? (
                  <p className="text-sm text-gray-600">Loading slots...</p>
                ) : isHoliday ? (
                  <p className="text-sm text-amber-700">Doctor is not available on this day.</p>
                ) : slots.length === 0 ? (
                  <p className="text-sm text-gray-600">No slots available for this date.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {slots.map((slot) => (
                      <SlotButton
                        key={`${slot.startTime}-${slot.endTime}`}
                        slot={slot}
                        isSelected={
                          selectedSlot?.startTime === slot.startTime &&
                          selectedSlot?.endTime === slot.endTime
                        }
                        onSelect={setSelectedSlot}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="message" className="mb-2 block text-sm font-medium text-gray-700">
                  Message
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your symptoms or reason for visit..."
                  className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <button
                type="button"
                onClick={handleBookAppointment}
                disabled={booking || !selectedSlot || !message.trim()}
                className="w-full rounded-md bg-teal-600 px-4 py-3 font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {booking ? 'Booking...' : 'Book Appointment'}
              </button>

              {!user && (
                <p className="text-center text-sm text-gray-600">
                  Login as a patient to book an appointment.
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-600">Select a doctor to view availability.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorBooking;
