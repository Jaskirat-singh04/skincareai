import { useNavigate } from "react-router-dom";
import { LogOut, Mail, Shield, Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-xl font-bold text-gray-900">Profile</h1>

      <div className="mt-5 flex flex-col items-center rounded-2xl bg-white p-6 shadow-sm">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white"
          style={{ backgroundColor: user?.avatarColor ?? "#f43f5e" }}
        >
          {user?.name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .slice(0, 2)}
        </div>
        <p className="mt-3 text-sm font-semibold text-gray-800">{user?.name}</p>
        <p className="text-xs text-gray-500">{user?.email}</p>
        <span className="mt-2 flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-semibold text-rose-600">
          {user?.role === "doctor" && <Stethoscope size={12} />}
          {user?.role === "doctor" ? user.specialty || "Dermatologist" : "Patient"}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <Mail size={16} className="text-gray-400" />
          <span className="text-sm text-gray-700">Notification preferences</span>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
          <Shield size={16} className="text-gray-400" />
          <span className="text-sm text-gray-700">Privacy & data</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-sm"
        >
          <LogOut size={16} className="text-rose-500" />
          <span className="text-sm font-medium text-rose-500">Log out</span>
        </button>
      </div>

      <p className="mt-8 text-center text-[10px] text-gray-400">
        DermaCare MVP · face scan analysis is a demo and not a medical diagnosis.
      </p>
    </div>
  );
}
