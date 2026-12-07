import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { DemoShowcasePage } from './pages/DemoShowcasePage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { SignupPage } from './pages/SignupPage.jsx';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { NewBriefPage } from './pages/NewBriefPage.jsx';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage.jsx';
import { SpecificationPage } from './pages/SpecificationPage.jsx';
import { SharedSpecPage } from './pages/SharedSpecPage.jsx';
import { ClarificationsHubPage } from './pages/ClarificationsHubPage.jsx';
import { SpecificationsHubPage } from './pages/SpecificationsHubPage.jsx';
import { TemplatesPage } from './pages/TemplatesPage.jsx';
import { SettingsPage } from './pages/SettingsPage.jsx';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/demo" element={<DemoShowcasePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/shared/:token" element={<SharedSpecPage />} />

              {/* Protected Workspace Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects"
                element={
                  <ProtectedRoute>
                    <DashboardPage projectsOnly />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/new-brief"
                element={
                  <ProtectedRoute>
                    <NewBriefPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/:projectId"
                element={
                  <ProtectedRoute>
                    <ProjectWorkspacePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/projects/:projectId/specification"
                element={
                  <ProtectedRoute>
                    <SpecificationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/clarifications"
                element={
                  <ProtectedRoute>
                    <ClarificationsHubPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/specifications"
                element={
                  <ProtectedRoute>
                    <SpecificationsHubPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/templates"
                element={
                  <ProtectedRoute>
                    <TemplatesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
