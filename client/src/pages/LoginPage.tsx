import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f8f8fb] px-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col items-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500 text-white">
            <Stethoscope size={24} />
          </div>
          <h1 className="text-lg font-bold text-gray-900">Welcome back</h1>
          <p className="text-xs text-gray-500">Log in to DermaCare</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-rose-400"
          />
          {error && <p className="text-xs text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-rose-500 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {submitting ? "Logging in…" : "Log In"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-gray-500">
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-rose-500">
            Sign up
          </Link>
        </p>

        <div className="mt-5 rounded-xl bg-gray-50 p-3 text-[11px] leading-relaxed text-gray-500">
          <p className="font-semibold text-gray-600">Demo doctor accounts (to test video calls):</p>
          <p>dr.mehta@dermacare.demo · dr.shah@dermacare.demo · dr.rao@dermacare.demo</p>
          <p>Password: <span className="font-mono">doctor123</span></p>
        </div>
      </div>
    </div>
  );
}
