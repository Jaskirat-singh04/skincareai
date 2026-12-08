import { NavLink } from "react-router-dom";
import { Camera, FlaskConical, LineChart, CalendarDays, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const PATIENT_TABS = [
  { to: "/", label: "Scan", icon: Camera },
  { to: "/ingredients", label: "Ingredients", icon: FlaskConical },
  { to: "/progress", label: "Progress", icon: LineChart },
  { to: "/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/profile", label: "Profile", icon: User },
];

// Doctors only need their consultations and profile — scan/ingredients/progress
// are patient-facing skincare tools.
const DOCTOR_TABS = [
  { to: "/appointments", label: "Appointments", icon: CalendarDays },
  { to: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const { user } = useAuth();
  const tabs = user?.role === "doctor" ? DOCTOR_TABS : PATIENT_TABS;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-around px-3 py-2">
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium transition-colors ${
                isActive ? "text-rose-500" : "text-gray-400"
              }`
            }
          >
            <Icon size={20} strokeWidth={2.2} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
