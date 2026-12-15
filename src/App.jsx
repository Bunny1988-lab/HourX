import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { MotionConfig, motion } from 'motion/react';

import Navbar from './components/Navbar';
import { AuthProvider, ProtectedRoute, Login, Signup, useAuth } from './features/auth';
import { Home } from './features/home';
import { Discover } from './features/discovery';
import { SkillDetails } from './features/booking';
import { Teach } from './features/teaching';
import { Wallet, fetchWallet, resetWallet } from './features/wallet';
import { Profile } from './features/profile';
import { pageVariants } from './motion/variants';

export default function App() {
  const credits = useSelector((state) => state.wallet.credits);

  useEffect(() => {
    document.title = `HourX (${credits} Hours Credit) - Skill Exchange`;
  }, [credits]);

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <div className="app-container">
            <AppContent />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

function AppContent() {
  const location = useLocation();
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useAuth();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';

  // Load the authenticated user's wallet from JSON Server into Redux.
  useEffect(() => {
    if (isAuthenticated && user?.id) {
      dispatch(fetchWallet(user.id));
    } else if (!isAuthenticated) {
      dispatch(resetWallet());
    }
  }, [isAuthenticated, user?.id, dispatch]);

  return (
    <>
      {!isAuthPage && <Navbar />}

      <main className="main-content">
        <motion.div
          key={location.pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
        >
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />

            <Route
              path="/discover"
              element={
                <ProtectedRoute>
                  <Discover />
                </ProtectedRoute>
              }
            />

            <Route
              path="/skill/:id"
              element={
                <ProtectedRoute>
                  <SkillDetails />
                </ProtectedRoute>
              }
            />

            <Route
              path="/teach"
              element={
                <ProtectedRoute>
                  <Teach />
                </ProtectedRoute>
              }
            />

            <Route
              path="/wallet"
              element={
                <ProtectedRoute>
                  <Wallet />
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

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </motion.div>
      </main>
    </>
  );
}
