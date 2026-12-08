import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { initAnalytics } from './hooks/useAnalytics.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const About = lazy(() => import('./pages/About.jsx'));
const Certificates = lazy(() => import('./pages/Certificates.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Footer = lazy(() => import('./components/Footer.jsx'));
const Hero = lazy(() => import('./pages/Hero.jsx'));
const Navbar = lazy(() => import('./components/Navbar.jsx'));
const Projects = lazy(() => import('./pages/Projects.jsx'));
const Skills = lazy(() => import('./pages/Skills.jsx'));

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

function NavbarFallback() {
  return (
    <header className="navbar" role="banner">
      <div className="navbar__brand" style={{ background: 'var(--primary)' }}>H</div>
      <nav className="navbar__links" aria-label="Main navigation">
        <span className="hero-skeleton nav-skeleton" />
        <span className="hero-skeleton nav-skeleton" />
        <span className="hero-skeleton nav-skeleton" />
        <span className="hero-skeleton nav-skeleton" />
        <span className="hero-skeleton nav-skeleton" />
        <span className="hero-skeleton nav-skeleton" />
      </nav>
      <div className="navbar__actions">
        <span className="hero-skeleton button-skeleton" />
      </div>
    </header>
  );
}

function FooterFallback() {
  return (
    <footer className="footer" role="contentinfo">
      <div>
        <strong className="hero-skeleton">Loading...</strong>
        <p className="hero-skeleton">Loading...</p>
        <p className="hero-skeleton">Loading...</p>
      </div>
      <div className="footer__links">
        <span className="hero-skeleton nav-skeleton" />
        <span className="hero-skeleton nav-skeleton" />
      </div>
    </footer>
  );
}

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

const publicSections = [Hero, About, Projects, Skills, Certificates, Contact];

function PublicSections() {
  const mainRef = useRef(null);

  useEffect(() => {
    const main = mainRef.current;
    let observer;

    function scrollToHash() {
      observer?.disconnect();
      const id = window.location.hash.slice(1);
      if (!id || document.getElementById(id)) return;

      observer = new MutationObserver(() => {
        const section = document.getElementById(id);
        if (!section) return;
        observer.disconnect();
        section.scrollIntoView({ behavior: 'instant' });
      });
      observer.observe(main, { childList: true, subtree: true });
    }

    scrollToHash();
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      observer?.disconnect();
      window.removeEventListener('hashchange', scrollToHash);
    };
  }, []);

  return (
    <main id="main-content" ref={mainRef}>
      {publicSections.reduceRight((following, Section) => (
        <Suspense fallback={null}>
          <Section />
          {following}
        </Suspense>
      ), null)}
    </main>
  );
}

function Portfolio() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="portfolio-site">
      <SeoUpdater />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
      </Suspense>
      <PublicSections />
      <Suspense fallback={<FooterFallback />}>
        <Footer />
      </Suspense>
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
