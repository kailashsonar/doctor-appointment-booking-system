const DoctorCard = ({ doctor, isSelected, onSelect }) => {
  const name = doctor.userId?.username || 'Unknown Doctor';
  const specialization = doctor.specialization || 'General';
  const location = doctor.location || 'N/A';

  return (
    <button
      type="button"
      onClick={() => onSelect(doctor)}
      className={`w-full rounded-lg border p-4 text-left transition hover:shadow-md ${
        isSelected
          ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-200'
          : 'border-gray-200 bg-white hover:border-teal-300'
      }`}
    >
      <div className="flex items-start gap-3">
        {doctor.userId?.profileImg?.url ? (
          <img
            src={doctor.userId.profileImg.url}
            alt={name}
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-100 text-lg font-semibold text-teal-700">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-gray-900">{name}</h3>
          <p className="text-sm text-teal-600">{specialization}</p>
          <p className="mt-1 text-sm text-gray-500">{location}</p>
        </div>
      </div>
    </button>
  );
};

export default DoctorCard;
