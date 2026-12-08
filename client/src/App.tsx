import { Route, Routes, useLocation } from "react-router-dom";
import BottomNav from "./components/BottomNav";
import ScanPage from "./pages/ScanPage";
import IngredientsPage from "./pages/IngredientsPage";
import ProgressPage from "./pages/ProgressPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import ProfilePage from "./pages/ProfilePage";
import ConsultationPage from "./pages/ConsultationPage";

export default function App() {
  const location = useLocation();
  const isConsultation = location.pathname.startsWith("/consultation");

  return (
    <div className="min-h-dvh bg-[#f8f8fb]">
      <Routes>
        <Route path="/" element={<ScanPage />} />
        <Route path="/ingredients" element={<IngredientsPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/appointments" element={<AppointmentsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/consultation/:roomName" element={<ConsultationPage />} />
      </Routes>
      {!isConsultation && <BottomNav />}
    </div>
  );
}
