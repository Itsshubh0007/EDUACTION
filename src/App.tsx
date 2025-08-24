import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { useAuth } from './hooks/useAuth';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { DashboardRedirect } from './pages/DashboardRedirect';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { ChatInterface } from './components/student/ChatInterface';
import { TestInterface } from './components/student/TestInterface';
import { TestGenerator } from './components/teacher/TestGenerator';
import { StudentAnalytics } from './components/teacher/StudentAnalytics';

function AppContent() {
  const { user, profile } = useAuth();
  const showSidebar = user && (
    location.pathname.startsWith('/student/') || 
    location.pathname.startsWith('/teacher/')
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />
      <div className="flex">
        {showSidebar && profile && (
          <Sidebar role={profile.role} />
        )}
        <main className={`flex-1 ${showSidebar ? 'p-8' : ''}`}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<RegisterForm />} />
            <Route path="/dashboard" element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            } />
            
            {/* Student Routes */}
            <Route path="/student/dashboard" element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/chat" element={
              <ProtectedRoute requiredRole="student">
                <ChatInterface />
              </ProtectedRoute>
            } />
            <Route path="/student/tests" element={
              <ProtectedRoute requiredRole="student">
                <TestInterface />
              </ProtectedRoute>
            } />
            <Route path="/student/results" element={
              <ProtectedRoute requiredRole="student">
                <TestInterface />
              </ProtectedRoute>
            } />
            
            {/* Teacher Routes */}
            <Route path="/teacher/dashboard" element={
              <ProtectedRoute requiredRole="teacher">
                <TeacherDashboard />
              </ProtectedRoute>
            } />
            <Route path="/teacher/create-test" element={
              <ProtectedRoute requiredRole="teacher">
                <TestGenerator />
              </ProtectedRoute>
            } />
            <Route path="/teacher/tests" element={
              <ProtectedRoute requiredRole="teacher">
                <TestGenerator />
              </ProtectedRoute>
            } />
            <Route path="/teacher/analytics" element={
              <ProtectedRoute requiredRole="teacher">
                <StudentAnalytics />
              </ProtectedRoute>
            } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppContent />
      </Router>
    </ThemeProvider>
  );
}

export default App;