import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { initAnalytics } from './hooks/useAnalytics.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';

import About from './pages/About.jsx';
import Certificates from './pages/Certificates.jsx';
import Contact from './pages/Contact.jsx';
import Footer from './components/Footer.jsx';
import PortfolioChat from './components/PortfolioChat.jsx';
import Hero from './pages/Hero.jsx';
import Navbar from './components/Navbar.jsx';
import Projects from './pages/Projects.jsx';
import Skills from './pages/Skills.jsx';

import { AuthProvider } from './context/AuthContext.jsx';
import { DataProvider, useData } from './context/DataContext.jsx';
import { ThemeProvider, useTheme } from './context/ThemeContext.jsx';

const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute.jsx'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout.jsx'));
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const ProjectsAdmin = lazy(() => import('./pages/admin/ProjectsAdmin.jsx'));
const SkillsAdmin = lazy(() => import('./pages/admin/SkillsAdmin.jsx'));
const CertificatesAdmin = lazy(() => import('./pages/admin/CertificatesAdmin.jsx'));
const MessagesAdmin = lazy(() => import('./pages/admin/MessagesAdmin.jsx'));
const AnalyticsAdmin = lazy(() => import('./pages/admin/AnalyticsAdmin.jsx'));
const SettingsAdmin = lazy(() => import('./pages/admin/SettingsAdmin.jsx'));

function SeoUpdater() {
  const { settings } = useData();

  useEffect(() => {
    if (settings.seo?.title) {
      document.title = settings.seo.title;
    }
    if (settings.seo?.description) {
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', settings.seo.description);
    }
  }, [settings.seo]);

  return null;
}

function Portfolio() {
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <div className="portfolio-site">
      <SeoUpdater />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <main id="main-content">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Certificates />
        <Contact />
      </main>
      <Footer />
      <PortfolioChat />
    </div>
  );
}

function AnalyticsInit() {
  useEffect(() => {
    initAnalytics();
  }, []);
  return null;
}

function AdminFallback() {
  return (
    <div className="admin-loading" role="status" aria-label="Loading admin panel">
      <div className="admin-loading__spinner" />
      <p style={{ color: 'var(--muted)', fontWeight: 700 }}>Loading...</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <DataProvider>
          <AuthProvider>
            <AnalyticsInit />
            <ErrorBoundary>
              <Suspense fallback={<AdminFallback />}>
                <Routes>
                  <Route path="/" element={<Portfolio />} />

                  <Route path="/admin/login" element={<Login />} />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Dashboard />} />
                    <Route path="projects" element={<ProjectsAdmin />} />
                    <Route path="skills" element={<SkillsAdmin />} />
                    <Route path="certificates" element={<CertificatesAdmin />} />
                    <Route path="contact" element={<MessagesAdmin />} />
                    <Route path="analytics" element={<AnalyticsAdmin />} />
                    <Route path="settings" element={<SettingsAdmin />} />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </AuthProvider>
        </DataProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
