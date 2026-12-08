import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lightbulb, Loader2, Sparkles } from "lucide-react";
import CameraCapture from "../components/CameraCapture";
import { api, type ScanResult } from "../lib/api";

const TIPS = [
  "Use natural lighting when possible",
  "Remove glasses and masks",
  "Keep a neutral expression",
  "Position face 12-18 inches from camera",
];

const SEVERITY_STYLES: Record<string, string> = {
  low: "bg-emerald-100 text-emerald-700",
  moderate: "bg-amber-100 text-amber-700",
  high: "bg-rose-100 text-rose-700",
};

export default function ScanPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleCapture(dataUrl: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysis = await api.analyzeScan(dataUrl);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="mb-4 text-center text-sm font-semibold tracking-wide text-gray-500">
        Scan
      </h1>

      <CameraCapture onCapture={handleCapture} />

      {loading && (
        <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-white p-4 text-sm font-medium text-gray-600 shadow-sm">
          <Loader2 className="animate-spin" size={18} />
          Analyzing your skin with AI…
        </div>
      )}

      {error && (
        <p className="mt-4 rounded-xl bg-rose-50 p-3 text-center text-sm text-rose-600">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-6 space-y-3 rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-rose-500" />
              <span className="text-sm font-semibold text-gray-800">
                {result.skinType} Skin
              </span>
            </div>
            <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-600">
              Score {result.score}%
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {result.concerns.map((c) => (
              <span
                key={c.name}
                className={`rounded-full px-3 py-1 text-xs font-medium ${SEVERITY_STYLES[c.severity]}`}
                title={c.note}
              >
                {c.name}
              </span>
            ))}
          </div>

          <ul className="space-y-1 pt-1 text-xs text-gray-600">
            {result.suggestions.map((s) => (
              <li key={s}>• {s}</li>
            ))}
          </ul>

          {result.source === "mock" && (
            <p className="pt-1 text-[10px] text-gray-400">
              Demo analysis (set GEMINI_API_KEY on the server for live AI vision).
            </p>
          )}

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => navigate("/ingredients")}
              className="flex-1 rounded-xl bg-gray-900 py-2.5 text-xs font-semibold text-white"
            >
              View Ingredients
            </button>
            <button
              onClick={() => navigate("/appointments")}
              className="flex-1 rounded-xl bg-rose-500 py-2.5 text-xs font-semibold text-white"
            >
              Book Dermatologist
            </button>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="mt-6 rounded-2xl bg-amber-50 p-4">
          <div className="mb-2 flex items-center gap-2">
            <Lightbulb size={16} className="text-amber-500" />
            <span className="text-sm font-semibold text-gray-800">Tips for Best Results</span>
          </div>
          <ul className="space-y-1 text-xs text-gray-600">
            {TIPS.map((tip) => (
              <li key={tip}>• {tip}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
