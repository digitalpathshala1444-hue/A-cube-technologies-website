import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { LoadingScreen } from './components/LoadingScreen';
import { CustomLogoCursor } from './components/CustomLogoCursor';
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';

// Lazy-load secondary routes so the initial "/" service wheel bundle stays lean and fast
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({
    default: m.ServiceDetailPage,
  }))
);
const ProjectsPage = lazy(() =>
  import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage }))
);
const TeamPage = lazy(() =>
  import('./pages/TeamPage').then((m) => ({ default: m.TeamPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

function RouteFallback() {
  return <div className="min-h-[60vh] bg-[#FFFFFF]" aria-hidden="true" />;
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<RouteFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageFrame>
                <HomePage />
              </PageFrame>
            }
          />
          <Route
            path="/about"
            element={
              <PageFrame>
                <AboutPage />
              </PageFrame>
            }
          />
          <Route
            path="/services"
            element={
              <PageFrame>
                <ServicesPage />
              </PageFrame>
            }
          />
          <Route
            path="/services/:slug"
            element={
              <PageFrame>
                <ServiceDetailPage />
              </PageFrame>
            }
          />
          <Route
            path="/projects"
            element={
              <PageFrame>
                <ProjectsPage />
              </PageFrame>
            }
          />
          <Route
            path="/team"
            element={
              <PageFrame>
                <TeamPage />
              </PageFrame>
            }
          />
          <Route
            path="/contact"
            element={
              <PageFrame>
                <ContactPage />
              </PageFrame>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isFullscreenWheelHome = pathname === '/';

  return (
    <div
      className={
        isFullscreenWheelHome
          ? 'min-h-[100dvh] w-full overflow-x-hidden md:overflow-hidden bg-[#F7F6F3] text-[#1B201E]'
          : 'min-h-screen flex flex-col bg-[#FFFFFF] text-[#1B201E]'
      }
    >
      {!isFullscreenWheelHome && <Navigation />}
      <main className={isFullscreenWheelHome ? 'w-full' : 'flex-1'}>
        <AnimatedRoutes />
      </main>
      {!isFullscreenWheelHome && <Footer />}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <CustomLogoCursor />
        <LoadingScreen />
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}
