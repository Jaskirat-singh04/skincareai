import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { ScanLine, TrendingUp, Target, Flame } from "lucide-react";
import { api, type ScanResult } from "../lib/api";

function formatDay(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "short" });
}

export default function ProgressPage() {
  const [scans, setScans] = useState<ScanResult[]>([]);

  useEffect(() => {
    api.listScans().then(setScans).catch(() => setScans([]));
  }, []);

  const latest = scans[0];
  const chartData = [...scans]
    .slice(0, 7)
    .reverse()
    .map((s) => ({ day: formatDay(s.createdAt), score: s.score }));

  const trendPct =
    scans.length > 1 ? Math.round(((scans[0].score - scans[scans.length - 1].score) / 100) * 100) : 0;

  const stats = [
    {
      label: "Scans Completed",
      value: scans.length,
      icon: ScanLine,
      color: "text-sky-600 bg-sky-50",
    },
    {
      label: "Skin Score",
      value: latest ? `${latest.score}%` : "–",
      icon: TrendingUp,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Active Concerns",
      value: latest?.concerns.length ?? 0,
      icon: Target,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Streak",
      value: `${Math.min(scans.length, 7)} days`,
      icon: Flame,
      color: "text-rose-600 bg-rose-50",
    },
  ];

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-xl font-bold text-gray-900">Your Progress</h1>
      <p className="mt-1 text-xs text-gray-500">Track your skin health journey with AI insights</p>

      <h2 className="mt-5 mb-2 text-sm font-semibold text-gray-700">Overview</h2>
      <div className="grid grid-cols-2 gap-3">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-2xl bg-white p-4 shadow-sm">
            <div className={`mb-2 inline-flex rounded-lg p-1.5 ${color}`}>
              <Icon size={16} />
            </div>
            <p className="text-lg font-bold text-gray-900">{value}</p>
            <p className="text-[11px] text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold text-gray-700">Skin Health Trends</h2>
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">Skin Health Score</p>
            <p className="text-lg font-bold text-gray-900">{latest ? `${latest.score}%` : "–"}</p>
          </div>
          {scans.length > 1 && (
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-600">
              {trendPct >= 0 ? "+" : ""}
              {trendPct}% improvement
            </span>
          )}
        </div>

        {chartData.length > 0 ? (
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                />
                <Tooltip cursor={{ fill: "#f3f4f6" }} />
                <Bar dataKey="score" fill="#34d399" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-xs text-gray-400">
            Complete a face scan to start tracking your trends.
          </p>
        )}
        <p className="mt-1 text-[10px] text-gray-400">Last {chartData.length || 0} scans</p>
      </div>
    </div>
  );
}
