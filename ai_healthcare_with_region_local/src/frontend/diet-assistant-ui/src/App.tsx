import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { CircularProgress, Typography, Button } from '@mui/material';
import Box from '@mui/material/Box';
import { UserProvider, useUser } from './contexts/UserContext';
import { ProgressProvider } from './contexts/ProgressContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { MealsProvider } from './contexts/MealsContext';
import Navigation from './components/Navigation';
import AuthPage from './components/Auth/AuthPage';
import UserForm from './components/UserForm';
import DietPlanView from './components/DietPlan';
import Dashboard from './components/Dashboard';
import Progress from './components/Progress';
import Achievements from './components/Achievements';
import Settings from './components/Settings';
import Profile from './components/Profile';
import RegionDietPlan from './components/RegionDietPlan';
import LoadingAnimation from './components/LoadingAnimation';
import { lightTheme, darkTheme } from './theme';



function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading, hasCompletedForm } = useUser();
  const location = useLocation();

  if (isLoading) {
    return (
      <Box sx={{ 
        width: '100vw', 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center' 
      }}>
        <LoadingAnimation message="Loading your profile..." />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // If user hasn't completed the initial form, redirect to form
  if (!hasCompletedForm && location.pathname !== '/form') {
    return <Navigate to="/form" replace />;
  }

  return <>{children}</>;
}

function ThemedApp() {
  const { isDarkMode, user, hasCompletedForm, updateUserData } = useUser();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleFormSubmit = (formData: any) => {
    updateUserData(formData);
  };


  // Determine current page based on path
  const getCurrentPage = () => {
    const path = window.location.pathname;
    if (path === '/form') return 'form';
    if (path === '/plan') return 'plan';
    if (path === '/progress') return 'progress';
    if (path === '/achievements') return 'achievements';
    if (path === '/settings') return 'settings';
    if (path === '/profile') return 'profile';
    if (path === '/region-diet') return 'region-diet';
    return 'dashboard';
  };
  
  if (!user) {
    return (
      <ThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
        <CssBaseline />
        <AuthPage />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
      <CssBaseline />
      <Box sx={{ display: 'flex' }}>
        <Navigation
          currentPage={getCurrentPage()}
          isOpen={isSidebarOpen}
          onToggle={toggleSidebar}
          showBackButton={getCurrentPage() === 'plan' || getCurrentPage() === 'region-diet'}
        />
        <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
          <Routes>
            <Route 
              path="/form" 
              element={
                <ProtectedRoute>
                  <UserForm onSubmit={handleFormSubmit} />
                </ProtectedRoute>
              } 
            />
            <Route
              path="/plan"
              element={
                <ProtectedRoute>
                  <DietPlanView
                    onBack={() => window.history.back()}
                  />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/progress" 
              element={
                <ProtectedRoute>
                  <Progress />
                </ProtectedRoute>
              } 
            />
            <Route
              path="/achievements"
              element={
                <ProtectedRoute>
                  <Achievements />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/region-diet"
              element={
                <ProtectedRoute>
                  <RegionDietPlan />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route 
              path="/" 
              element={
                <Navigate 
                  to={hasCompletedForm ? "/dashboard" : "/form"} 
                  replace 
                />
              } 
            />
          </Routes>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <UserProvider>
        <ProgressProvider>
          <NotificationProvider>
            <MealsProvider>
              <Routes>
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/*" element={<ThemedApp />} />
              </Routes>
            </MealsProvider>
          </NotificationProvider>
        </ProgressProvider>
      </UserProvider>
    </BrowserRouter>
  );
}

export default App;
