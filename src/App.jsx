import React, { useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom';
import AnnouncementBar from './components/AnnouncementBar';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import SideDrawer from './components/SideDrawer';
import ToastContainer from './components/ToastContainer';
import ModalRoot from './components/modals/ModalRoot';
import { AppProvider } from './context/AppContext';
import AboutPage from './pages/AboutPage';
import DashboardPage from './pages/DashboardPage';
import FindRidePage from './pages/FindRidePage';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import OfferRidePage from './pages/OfferRidePage';
import ProfilePage from './pages/ProfilePage';
import { scrollToSection } from './utils/scroll';

function ScrollManager() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(search);
    const section = params.get('section');
    if (section) {
      const t = setTimeout(() => scrollToSection(section), 90);
      return () => clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return undefined;
  }, [pathname, search]);

  return null;
}

export function AppShell() {
  return (
    <>
      <ScrollManager />
      <AnnouncementBar />
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/find-ride" element={<FindRidePage />} />
        <Route path="/offer-ride" element={<OfferRidePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <ToastContainer />
      <Footer />
      <SideDrawer />
      <ModalRoot />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppShell />
      </HashRouter>
    </AppProvider>
  );
}
