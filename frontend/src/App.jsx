import React, { useEffect, useState } from 'react';
import API from './api';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { ThemeProvider } from './context/ThemeContext';
import { ColorProvider } from './context/ColorContext';
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/about";
import NotFound from "./pages/NotFound";
import PageLoader from "./components/PageLoader";
import VL from "./pages/vl";
import Fond from "./pages/fond";
import Detailfond from "./pages/Detailfond";

// Admin Imports
import AdminLayout from './admin/Layout/Layout';
import Dashboard from './admin/pages/Dashboard';
import Funds from './admin/pages/Funds';
import Users from './admin/pages/Users';
import Settings from './admin/pages/Settings';
import Login from './admin/pages/Login';
import PrivateRoute from './admin/PrivateRoute';
import Vl from './admin/pages/Vl';
import HistoriqueVl from './admin/pages/Historique_vl';
import ProfileAdmin from './admin/pages/ProfileAdmin';

const AppContent = () => {
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  // Check if current route is an admin route
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isExcludedRoute = location.pathname.startsWith('/track'); // Just in case

  useEffect(() => {
    const trackVisit = async () => {
      try {
        await API.post('/traffic/track', {
          url: window.location.pathname + window.location.search,
          userAgent: navigator.userAgent
        });
      } catch (err) {
        // Silently fail for tracking
        console.warn('Tracking failed:', err.message);
      }
    };

    trackVisit();
  }, [location.pathname]);

  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 800);
    return () => clearTimeout(timeout);
  }, [location]);

  return (
    <div className="min-h-screen transition-all duration-500 bg-main text-main">
      {!isAdminRoute && <Navbar />}
      {loading && <PageLoader />}
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/vl" element={<VL />} />
        <Route path="/fond" element={<Fond />} />
        <Route path="/fond/:id" element={<Detailfond />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/admin/login" element={<Login setLoggedIn={setLoggedIn} />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<PrivateRoute><AdminLayout /></PrivateRoute>}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="funds" element={<Funds />} />
          <Route path="users" element={<Users />} />
          <Route path="settings" element={<Settings />} />
          <Route path="profile" element={<ProfileAdmin />} />
          
        </Route>
      </Routes>

      {!isAdminRoute && <Footer />}
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <ColorProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </ColorProvider>
    </ThemeProvider>
  );
};

export default App;
