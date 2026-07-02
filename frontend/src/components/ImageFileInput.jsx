import { useEffect, useState } from 'react';

const ImageFileInput = ({ id = 'profile', label = 'Profile Image (optional)', onChange }) => {
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleChange = (event) => {
    const file = event.target.files?.[0] || null;
    setPreviewUrl(file ? URL.createObjectURL(file) : '');
    onChange(file);
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={id}
        name="profile"
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleChange}
        className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
      />
      {previewUrl && (
        <img
          src={previewUrl}
          alt="Selected profile preview"
          className="mt-2 h-16 w-16 rounded-full border border-gray-200 object-cover"
        />
      )}
    </div>
  );
};

export default ImageFileInput;
