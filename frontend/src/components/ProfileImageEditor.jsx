import { useState } from 'react';
import { updateProfileImage } from '../api/authApi';

const ProfileImageEditor = ({ user, onUpdated }) => {
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.append('profile', file);
      const response = await updateProfileImage(formData);
      onUpdated(response.data.data);
      setFeedback({ type: 'success', text: 'Profile image updated successfully.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update image.',
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      {user?.profileImg?.url ? (
        <img
          src={user.profileImg.url}
          alt={user.username}
          className="h-24 w-24 rounded-full border border-gray-200 object-cover"
        />
      ) : (
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-teal-100 text-3xl font-semibold text-teal-700">
          {user?.username?.charAt(0)?.toUpperCase()}
        </div>
      )}

      <div className="text-center">
        <input
          type="file"
          id="profileImageUpdate"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleChange}
          disabled={uploading}
          className="hidden"
        />
        <label
          htmlFor="profileImageUpdate"
          className={`inline-block cursor-pointer rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200 ${uploading ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {uploading ? 'Uploading...' : 'Update Image'}
        </label>
        {feedback && (
          <p className={`mt-2 text-xs ${feedback.type === 'error' ? 'text-red-600' : 'text-green-600'}`}>
            {feedback.text}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfileImageEditor;
