// Routes for the partner portal. Every page except sign-in needs a
// (demo) session.
import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { isSignedIn } from './auth';
import { AppLayout } from './components/layout/AppLayout';
import { pages } from './pages';
import { Login } from './pages/Login';

function RequireAuth({ children }: { children: ReactNode }) {
  return isSignedIn() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          {pages.map(({ path, element }) => (
            <Route key={path} path={path} element={element} />
          ))}
        </Route>
        <Route path="*" element={<Navigate to={isSignedIn() ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
