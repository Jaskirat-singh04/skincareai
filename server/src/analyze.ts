// Face/skin analysis: uses Google Gemini Vision when GEMINI_API_KEY is set,
// otherwise falls back to a deterministic mock analyzer so the demo always works.

export interface Concern {
  name: string;
  severity: "low" | "moderate" | "high";
  note: string;
}

export interface SkinAnalysis {
  skinType: string;
  score: number;
  concerns: Concern[];
  suggestions: string[];
  source: "gemini" | "mock";
}

const CONCERN_POOL: Omit<Concern, "severity">[] = [
  { name: "Acne", note: "Breakouts around T-zone" },
  { name: "Redness", note: "Mild inflammation on cheeks" },
  { name: "Dark Spots", note: "Post-acne pigmentation" },
  { name: "Wrinkles", note: "Fine lines around eyes" },
  { name: "Pigmentation", note: "Uneven skin tone" },
  { name: "Dryness", note: "Flaking on forehead" },
];

const SKIN_TYPES = ["Oily", "Dry", "Combination", "Normal", "Sensitive"];

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function mockAnalyze(imageDataUrl: string): SkinAnalysis {
  // Derive a pseudo-seed from image payload length so repeat scans of the
  // same photo give stable-ish (but still varied) demo results.
  const seed = Math.max(1, imageDataUrl.length % 97);
  const rand = seededRandom(seed);

  const skinType = SKIN_TYPES[Math.floor(rand() * SKIN_TYPES.length)];
  const shuffled = [...CONCERN_POOL].sort(() => rand() - 0.5);
  const picked = shuffled.slice(0, 2 + Math.floor(rand() * 2));
  const severities: Concern["severity"][] = ["low", "moderate", "high"];

  const concerns: Concern[] = picked.map((c) => ({
    ...c,
    severity: severities[Math.floor(rand() * severities.length)],
  }));

  const score = Math.round(60 + rand() * 30);

  const suggestionBank: Record<string, string[]> = {
    Acne: ["Use a salicylic acid cleanser twice daily", "Avoid pore-clogging heavy oils"],
    Redness: ["Try a niacinamide serum to calm inflammation", "Use fragrance-free moisturizer"],
    "Dark Spots": ["Apply vitamin C serum in the morning", "Use SPF 50 daily to prevent worsening"],
    Wrinkles: ["Introduce a retinol at night, 2-3x/week", "Keep skin hydrated with hyaluronic acid"],
    Pigmentation: ["Use tranexamic acid or azelaic acid serum", "Consistent sunscreen is essential"],
    Dryness: ["Switch to a ceramide-based moisturizer", "Avoid hot water when washing face"],
  };

  const suggestions = Array.from(
    new Set(concerns.flatMap((c) => suggestionBank[c.name] ?? []))
  ).slice(0, 4);

  return { skinType, score, concerns, suggestions, source: "mock" };
}

async function geminiAnalyze(imageDataUrl: string, apiKey: string): Promise<SkinAnalysis> {
  const match = imageDataUrl.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) throw new Error("Invalid image data URL");
  const [, mimeType, base64Data] = match;

  const prompt = `You are a dermatology assistant. Analyze this face photo for general
skincare purposes (not a medical diagnosis). Respond ONLY with strict JSON matching:
{"skinType": string, "score": number (0-100 overall skin health),
 "concerns": [{"name": string, "severity": "low"|"moderate"|"high", "note": string}],
 "suggestions": [string]}
Keep concerns to the most visible 2-4 items from: Acne, Redness, Dark Spots, Wrinkles,
Pigmentation, Dryness. Keep suggestions practical and skincare-only, max 4.`;

  const resp = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: base64Data } },
            ],
          },
        ],
        generationConfig: { responseMimeType: "application/json" },
      }),
    }
  );

  if (!resp.ok) {
    throw new Error(`Gemini API error ${resp.status}: ${await resp.text()}`);
  }

  const json = await resp.json();
  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty Gemini response");

  const parsed = JSON.parse(text);
  return { ...parsed, source: "gemini" };
}

export async function analyzeFace(imageDataUrl: string): Promise<SkinAnalysis> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    try {
      return await geminiAnalyze(imageDataUrl, apiKey);
    } catch (err) {
      console.error("Gemini analysis failed, falling back to mock:", err);
      return mockAnalyze(imageDataUrl);
    }
  }
  return mockAnalyze(imageDataUrl);
}
