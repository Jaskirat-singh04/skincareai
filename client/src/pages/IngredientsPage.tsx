import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { api, type ScanResult } from "../lib/api";

const CONCERN_META: Record<
  string,
  { emoji: string; color: string; ingredients: { name: string; use: string }[] }
> = {
  Acne: {
    emoji: "🔴",
    color: "bg-rose-50",
    ingredients: [
      { name: "Salicylic Acid", use: "Unclogs pores, reduces breakouts" },
      { name: "Benzoyl Peroxide", use: "Kills acne-causing bacteria" },
      { name: "Niacinamide", use: "Reduces inflammation & oil" },
    ],
  },
  Redness: {
    emoji: "💗",
    color: "bg-pink-50",
    ingredients: [
      { name: "Centella Asiatica", use: "Soothes irritated skin" },
      { name: "Azelaic Acid", use: "Calms redness & rosacea" },
    ],
  },
  "Dark Spots": {
    emoji: "☀️",
    color: "bg-orange-50",
    ingredients: [
      { name: "Vitamin C", use: "Brightens & fades dark spots" },
      { name: "Alpha Arbutin", use: "Targets hyperpigmentation" },
    ],
  },
  Wrinkles: {
    emoji: "〰️",
    color: "bg-indigo-50",
    ingredients: [
      { name: "Retinol", use: "Boosts collagen, reduces fine lines" },
      { name: "Peptides", use: "Improves skin firmness" },
    ],
  },
  Pigmentation: {
    emoji: "🌓",
    color: "bg-amber-50",
    ingredients: [
      { name: "Tranexamic Acid", use: "Evens out skin tone" },
      { name: "Kojic Acid", use: "Lightens pigmented patches" },
    ],
  },
  Dryness: {
    emoji: "💧",
    color: "bg-sky-50",
    ingredients: [
      { name: "Hyaluronic Acid", use: "Deep hydration" },
      { name: "Ceramides", use: "Restores skin barrier" },
    ],
  },
};

export default function IngredientsPage() {
  const [query, setQuery] = useState("");
  const [latestScan, setLatestScan] = useState<ScanResult | null>(null);
  const [filter, setFilter] = useState<"all" | "recommended">("all");

  useEffect(() => {
    api
      .listScans()
      .then((scans) => setLatestScan(scans[0] ?? null))
      .catch(() => setLatestScan(null));
  }, []);

  const recommendedNames = useMemo(
    () => new Set(latestScan?.concerns.map((c) => c.name) ?? []),
    [latestScan]
  );

  const entries = Object.entries(CONCERN_META).filter(([name]) => {
    const matchesQuery = name.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all" || recommendedNames.has(name);
    return matchesQuery && matchesFilter;
  });

  return (
    <div className="mx-auto max-w-md px-4 pb-28 pt-6">
      <h1 className="text-xl font-bold text-gray-900">Ingredients</h1>
      <p className="mt-1 text-xs text-gray-500">
        Personalized skincare ingredients powered by AI
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2">
        <Search size={16} className="text-gray-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ingredients or concerns"
          className="w-full text-sm outline-none placeholder:text-gray-400"
        />
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
            filter === "all" ? "bg-gray-900 text-white" : "bg-white text-gray-600 border border-gray-200"
          }`}
        >
          All {Object.keys(CONCERN_META).length}
        </button>
        <button
          onClick={() => setFilter("recommended")}
          disabled={!latestScan}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold disabled:opacity-40 ${
            filter === "recommended" ? "bg-rose-500 text-white" : "bg-white text-gray-600 border border-gray-200"
          }`}
        >
          Recommended for You {recommendedNames.size || ""}
        </button>
      </div>

      <h2 className="mt-6 mb-3 text-sm font-semibold text-gray-700">Browse by Concern</h2>
      <div className="grid grid-cols-2 gap-3">
        {entries.map(([name, meta]) => (
          <div
            key={name}
            className={`relative rounded-2xl p-4 shadow-sm ${meta.color} ${
              recommendedNames.has(name) ? "ring-2 ring-rose-300" : ""
            }`}
          >
            <span className="text-2xl">{meta.emoji}</span>
            <p className="mt-2 text-sm font-semibold text-gray-800">{name}</p>
            <p className="text-[11px] text-gray-500">{meta.ingredients.length} ingredients</p>
            <ul className="mt-2 space-y-0.5 text-[10px] text-gray-500">
              {meta.ingredients.map((ing) => (
                <li key={ing.name} title={ing.use}>
                  • {ing.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {entries.length === 0 && (
          <p className="col-span-2 text-center text-xs text-gray-400">No matches found.</p>
        )}
      </div>
    </div>
  );
}
