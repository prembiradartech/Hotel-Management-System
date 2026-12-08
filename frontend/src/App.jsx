/** @format */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { MotionConfig, motion } from "framer-motion";
import Login from "./pages/Login";
import Rooms from "./pages/Rooms";
import Welcome from "./pages/Welcome";
import MyBookings from "./pages/MyBookings";
import Navbar from "./Navbar";
import ProtectedRoute from "./ProtectedRoute";
import Register from "./pages/Register";
import AddRoom from "./pages/AddRoom";
import AdminBookings from "./pages/AdminBookings";
import { ToastProvider } from "./Toast";
import ThemeToggle from "./ThemeToggle";
import Footer from "./Footer";
import Dashboard from "./pages/Dashboard";
import "./extras.css";

function Page({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}>
      {children}
    </motion.div>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route
              path="/login"
              element={
                <Page>
                  <Login />
                </Page>
              }
            />
            <Route
              path="/register"
              element={
                <Page>
                  <Register />
                </Page>
              }
            />
            <Route
              path="/rooms"
              element={
                <ProtectedRoute>
                  <Page>
                    <Rooms />
                  </Page>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-bookings"
              element={
                <ProtectedRoute>
                  <Page>
                    <MyBookings />
                  </Page>
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-room"
              element={
                <ProtectedRoute>
                  <Page>
                    <AddRoom />
                  </Page>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin-bookings"
              element={
                <ProtectedRoute>
                  <Page>
                    <AdminBookings />
                  </Page>
                </ProtectedRoute>
              }
            />
            <Route
              path="/welcome"
              element={
                <ProtectedRoute>
                  <Page>
                    <Welcome />
                  </Page>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Page>
                    <Dashboard />
                  </Page>
                </ProtectedRoute>
              }
            />
          </Routes>
          <Footer />
        </BrowserRouter>
        <ThemeToggle />
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
