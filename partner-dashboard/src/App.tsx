// Routes for the partner portal. Every page except sign-in needs a session
// from the HashGuard API.
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { AuthProvider, useAuth } from './auth';
import { AppLayout } from './components/layout/AppLayout';
import { Card, PageIntro } from './components/ui';
import { navGroups } from './nav';
import { pages } from './pages';
import { AcceptInvite } from './pages/AcceptInvite';
import { Login } from './pages/Login';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user === undefined) return <p className="app-loading">Checking your session…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

// Pages a role cannot use show this instead (the API refuses them anyway).
const pagePermission = new Map(navGroups.flatMap((g) => g.items).map((i) => [i.path, i.permission]));

function RequirePermission({ path, children }: { path: string; children: ReactNode }) {
  const { can } = useAuth();
  const permission = pagePermission.get(path);
  if (permission && !can(permission)) {
    return (
      <>
        <PageIntro eyebrow="Access" title="Not available for your role" description="This page is limited to other roles in your organization." />
        <Card>
          <p className="card-subtitle">Ask your Organization Admin if you need access. Your role and its permissions are shown on your profile.</p>
        </Card>
      </>
    );
  }
  return children;
}

function Fallback() {
  const { user } = useAuth();
  if (user === undefined) return null;
  return <Navigate to={user ? '/dashboard' : '/login'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/invite/:token" element={<AcceptInvite />} />
          <Route
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            {pages.map(({ path, element }) => (
              <Route key={path} path={path} element={<RequirePermission path={path}>{element}</RequirePermission>} />
            ))}
          </Route>
          <Route path="*" element={<Fallback />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
