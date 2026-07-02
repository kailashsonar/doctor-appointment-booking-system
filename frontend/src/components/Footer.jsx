const Footer = () => {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-6 text-center text-sm text-gray-500">
        <p>Healthcare Appointment Booking System</p>
        <p className="mt-1">© {new Date().getFullYear()} Healthcare. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
  