import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateTask from './pages/CreateTask';
import TaskDetail from './pages/TaskDetail';
import UsersManagement from './pages/UsersManagement';
import Worker from './pages/Worker';
import { UserRole } from './types';

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.rol)) {
    // Redirigir según el rol
    if (user.rol === UserRole.GESTOR) {
      return <Navigate to="/dashboard" replace />;
    } else {
      return <Navigate to="/worker" replace />;
    }
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  const { loadUserFromStorage, isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    loadUserFromStorage();
  }, [loadUserFromStorage]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#22c55e',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              user?.rol === UserRole.GESTOR ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Navigate to="/worker" replace />
              )
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={[UserRole.GESTOR]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/tasks/new"
          element={
            <ProtectedRoute allowedRoles={[UserRole.GESTOR]}>
              <CreateTask />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/tasks/:id"
          element={
            <ProtectedRoute allowedRoles={[UserRole.GESTOR]}>
              <TaskDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/dashboard/users"
          element={
            <ProtectedRoute allowedRoles={[UserRole.GESTOR]}>
              <UsersManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/worker"
          element={
            <ProtectedRoute allowedRoles={[UserRole.TRABAJADOR]}>
              <Worker />
            </ProtectedRoute>
          }
        />

        <Route
          path="/"
          element={
            isAuthenticated ? (
              user?.rol === UserRole.GESTOR ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <Navigate to="/worker" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
