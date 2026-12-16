import { Link } from 'react-router-dom';

const NotFound = () => (
  <section className="flex min-h-[50vh] items-center justify-center px-4 py-10">
    <div className="w-full max-w-xl rounded-xl border border-gray-100 bg-white px-6 py-10 text-center shadow-md sm:px-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-8 w-8">
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z" fill="currentColor" />
        </svg>
      </div>
      <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-teal-700">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold text-gray-900">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-gray-600">
        We couldn&apos;t find the page you&apos;re looking for. It may have moved or the address may be incorrect.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-full bg-teal-600 px-5 py-3 font-semibold text-white transition hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
      >
        Go to home
      </Link>
    </div>
  </section>
);

export default NotFound;
