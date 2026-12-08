import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../lib/api";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState<Role>("patient");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    specialty: "",
    bio: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await register({ ...form, role });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f8f8fb] px-4 py-8">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500 text-white">
            <Stethoscope size={24} />
          </div>
          <h1 className="text-lg font-bold text-gray-900">Create your account</h1>
          <p className="text-xs text-gray-500">Join DermaCare</p>
        </div>

        <div className="mb-4 flex rounded-xl bg-gray-100 p-1">
          <button
            type="button"
            onClick={() => setRole("patient")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
              role === "patient" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            I'm a Patient
          </button>
          <button
            type="button"
            onClick={() => setRole("doctor")}
            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
              role === "doctor" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            I'm a Dermatologist
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
          />
          <input
            required
            type="password"
            placeholder="Password (min. 6 characters)"
            minLength={6}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
          />

          {role === "doctor" && (
            <>
              <input
                placeholder="Specialty (e.g. Clinical Dermatologist)"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
              />
              <textarea
                placeholder="Short bio (optional)"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={2}
                className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
              />
            </>
          )}

          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-rose-500 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {submitting ? "Creating account…" : "Create Account"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-rose-500">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
