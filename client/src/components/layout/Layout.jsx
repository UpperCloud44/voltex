import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ScrollToTop from './ScrollToTop.jsx';
import SparkField from '../ui/SparkField.jsx';

// Shared shell for all public pages: header, routed content, footer.
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
      >
        Перейти к содержимому
      </a>
      <SparkField />
      <ScrollToTop />
      <Header />
      <main id="main" className="relative z-10 flex-1 pt-20">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
