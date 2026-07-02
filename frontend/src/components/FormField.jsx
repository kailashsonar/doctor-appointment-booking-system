const FormField = ({ label, ...inputProps }) => (
  <div>
    <label htmlFor={inputProps.id} className="mb-1 block text-sm font-medium text-gray-700">
      {label}
    </label>
    <input
      {...inputProps}
      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
    />
  </div>
);

export default FormField;
