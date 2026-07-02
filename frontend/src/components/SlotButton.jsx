const SlotButton = ({ slot, isSelected, onSelect }) => {
  const { startTime, endTime, available } = slot;

  if (!available) {
    return (
      <button
        type="button"
        disabled
        aria-label={`${startTime} - ${endTime}`}
        className="cursor-not-allowed rounded-md border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-400"
      >
        {startTime} - {endTime}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(slot)}
      className={`rounded-md border px-3 py-2 text-sm transition ${
        isSelected
          ? 'border-teal-600 bg-teal-600 text-white'
          : 'border-teal-300 bg-white text-teal-700 hover:bg-teal-50'
      }`}
    >
      {startTime} - {endTime}
    </button>
  );
};

export default SlotButton;
