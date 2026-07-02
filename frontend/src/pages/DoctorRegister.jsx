import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerDoctor } from '../api/authApi';
import FormField from '../components/FormField';
import ImageFileInput from '../components/ImageFileInput';

const DoctorRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    location: '',
    specialization: '',
  });
  const [profileFile, setProfileFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('username', form.username);
      formData.append('email', form.email);
      formData.append('password', form.password);
      formData.append('location', form.location);
      formData.append('specialization', form.specialization);
      if (profileFile) {
        formData.append('profile', profileFile);
      }

      const response = await registerDoctor(formData);
      setSuccess(response.data.message || 'Doctor registration successful.');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-lg bg-white p-8 shadow-md">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Doctor Registration</h1>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
            label="Username"
            id="username"
            name="username"
            type="text"
            required
            minLength={3}
            value={form.username}
            onChange={handleChange}
        />

        <FormField
            label="Email"
            id="email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
        />

        <FormField
            label="Password"
            id="password"
            name="password"
            type="password"
            required
            minLength={4}
            value={form.password}
            onChange={handleChange}
        />

        <FormField
            label="Specialization"
            id="specialization"
            name="specialization"
            type="text"
            required
            value={form.specialization}
            onChange={handleChange}
        />

        <FormField
            label="Location"
            id="location"
            name="location"
            type="text"
            required
            value={form.location}
            onChange={handleChange}
        />

        <ImageFileInput onChange={setProfileFile} />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700 disabled:opacity-50"
        >
          {loading ? 'Registering...' : 'Register as Doctor'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="text-teal-600 hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
};

export default DoctorRegister;
