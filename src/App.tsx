import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './context/ToastContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { ToastStack } from './components/ToastStack';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailsPage } from './pages/ProjectDetailsPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminGuard } from './admin/AdminGuard';

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  cacheKey: string
) {
  return lazy(async () => {
    const storageKey = `lazy-retry-${cacheKey}`;
    try {
      const mod = await factory();
      sessionStorage.removeItem(storageKey);
      return mod;
    } catch (firstError) {
      try {
        await new Promise((resolve) => window.setTimeout(resolve, 450));
        const retried = await factory();
        sessionStorage.removeItem(storageKey);
        return retried;
      } catch {
        const hasReloaded = sessionStorage.getItem(storageKey) === '1';
        if (!hasReloaded) {
          sessionStorage.setItem(storageKey, '1');
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        throw firstError;
      }
    }
  });
}

const AdminLoginPage = lazyWithRetry(
  () => import('./admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
  'admin-login'
);
const AdminDashboard = lazyWithRetry(
  () => import('./admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })),
  'admin-dashboard'
);

const AdminRouteFallback: React.FC = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--color-background)',
      color: 'var(--color-text)'
    }}
  >
    Loading studio portal...
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <LanguageProvider>
          <ThemeProvider>
            <AuthProvider>
              <PortfolioProvider>
                <BrowserRouter>
                  <Routes>
                    <Route element={<PublicLayout />}>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/portfolio" element={<PortfolioPage />} />
                      <Route path="/portfolio/category/:slug" element={<PortfolioPage />} />
                      <Route path="/portfolio/:slug" element={<ProjectDetailsPage />} />
                      <Route path="/contact" element={<ContactPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>

                    <Route
                      path="/admin/login"
                      element={
                        <Suspense fallback={<AdminRouteFallback />}>
                          <AdminLoginPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/studio-portal/login"
                      element={
                        <Suspense fallback={<AdminRouteFallback />}>
                          <AdminLoginPage />
                        </Suspense>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <Suspense fallback={<AdminRouteFallback />}>
                          <AdminGuard>
                            <AdminDashboard />
                          </AdminGuard>
                        </Suspense>
                      }
                    />
                    <Route
                      path="/studio-portal"
                      element={
                        <Suspense fallback={<AdminRouteFallback />}>
                          <AdminGuard>
                            <AdminDashboard />
                          </AdminGuard>
                        </Suspense>
                      }
                    />
                    <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
                  </Routes>
                </BrowserRouter>
                <ToastStack />
              </PortfolioProvider>
            </AuthProvider>
          </ThemeProvider>
        </LanguageProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
