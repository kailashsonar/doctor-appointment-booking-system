import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen w-full min-w-0 flex-col overflow-x-clip bg-gray-50">
      <Header />
      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;
