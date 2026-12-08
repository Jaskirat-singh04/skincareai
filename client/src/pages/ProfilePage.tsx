import { User, Mail, Shield } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-xl font-bold text-gray-900">Profile</h1>

      <div className="mt-5 flex flex-col items-center rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-500">
          <User size={28} />
        </div>
        <p className="mt-3 text-sm font-semibold text-gray-800">Demo Patient</p>
        <p className="text-xs text-gray-500">patient@dermacare.demo</p>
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
      </div>

      <p className="mt-8 text-center text-[10px] text-gray-400">
        DermaCare MVP · face scan analysis is a demo and not a medical diagnosis.
      </p>
    </div>
  );
}
