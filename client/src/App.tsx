import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ScanPage from "./pages/ScanPage";
import IngredientsPage from "./pages/IngredientsPage";
import ProgressPage from "./pages/ProgressPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import ProfilePage from "./pages/ProfilePage";
import ConsultationPage from "./pages/ConsultationPage";
import { useAuth } from "./context/AuthContext";

// Doctors land on their appointment list; scan/ingredients/progress are
// patient-only skincare tools.
function Home() {
  const { user } = useAuth();
  if (user?.role === "doctor") return <Navigate to="/appointments" replace />;
  return <ScanPage />;
}

export default function App() {
  const location = useLocation();
  const hideNav =
    location.pathname.startsWith("/consultation") ||
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <div className="min-h-dvh bg-[#f8f8fb]">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ingredients"
          element={
            <ProtectedRoute>
              <IngredientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <ProgressPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/appointments"
          element={
            <ProtectedRoute>
              <AppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/consultation/:roomName"
          element={
            <ProtectedRoute>
              <ConsultationPage />
            </ProtectedRoute>
          }
        />
      </Routes>
      {!hideNav && <BottomNav />}
    </div>
  );
}
