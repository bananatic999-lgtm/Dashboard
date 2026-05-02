"use client";

import { useEffect, useState } from "react";

type WeeklyReview = {
  id: number;
  week_start: string;
  review_text: string;
  created_at: string;
};

function getMonday(date: Date = new Date()): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatWeek(start: string) {
  const s = new Date(start + "T00:00:00");
  const e = new Date(s);
  e.setDate(e.getDate() + 6);
  const fmt = (d: Date) =>
    d.toLocaleDateString("de-DE", { day: "numeric", month: "short" });
  return `${fmt(s)} – ${fmt(e)}`;
}

export default function ReviewPage() {
  const thisWeek = getMonday();
  const [reviews, setReviews] = useState<WeeklyReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => r.json())
      .then(setReviews)
      .finally(() => setLoading(false));
  }, []);

  async function generate() {
    setGenerating(true);
    setError(null);
    const res = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ week_start: thisWeek }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Fehler beim Generieren.");
    } else {
      const data = await res.json();
      setReviews((prev) => {
        const without = prev.filter((r) => r.week_start !== data.week_start);
        return [{ id: Date.now(), ...data, created_at: new Date().toISOString() }, ...without];
      });
    }
    setGenerating(false);
  }

  const thisWeekReview = reviews.find((r) => r.week_start === thisWeek);
  const pastReviews = reviews.filter((r) => r.week_start !== thisWeek);
  const today = new Date();
  const isSunday = today.getDay() === 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-neutral-500">
        Laden…
      </div>
    );
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="text-xl font-semibold mb-1">Wochenreview</h1>
      <p className="text-neutral-500 text-sm mb-5">{formatWeek(thisWeek)}</p>

      {!isSunday && (
        <p className="text-xs text-neutral-600 mb-3">
          Review ist für Sonntag gedacht — aber du kannst jederzeit generieren.
        </p>
      )}

      {error && (
        <div className="mb-4 px-3 py-2 bg-red-900/40 border border-red-700 rounded text-red-400 text-sm">
          {error}
        </div>
      )}

      {thisWeekReview ? (
        <div className="mb-6">
          <div className="bg-neutral-900 border border-neutral-700 rounded p-4">
            <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
              {thisWeekReview.review_text}
            </p>
          </div>
          <button
            onClick={generate}
            disabled={generating}
            className="mt-3 w-full py-2.5 bg-neutral-800 text-neutral-300 border border-neutral-700 rounded text-sm hover:bg-neutral-700 disabled:opacity-50 transition-colors"
          >
            {generating ? "Generiere…" : "Neu generieren"}
          </button>
        </div>
      ) : (
        <button
          onClick={generate}
          disabled={generating}
          className="w-full py-3 bg-white text-black font-semibold rounded text-base hover:bg-neutral-200 disabled:opacity-50 transition-colors mb-6"
        >
          {generating ? "Generiere…" : "Review generieren"}
        </button>
      )}

      {pastReviews.length > 0 && (
        <div>
          <h2 className="text-sm text-neutral-500 mb-3 uppercase tracking-wide">
            Frühere Reviews
          </h2>
          <div className="space-y-3">
            {pastReviews.map((r) => (
              <details
                key={r.id}
                className="border border-neutral-800 rounded overflow-hidden"
              >
                <summary className="px-3 py-2.5 text-sm text-neutral-400 cursor-pointer hover:bg-neutral-800/50 list-none flex justify-between items-center">
                  <span>{formatWeek(r.week_start)}</span>
                  <span className="text-neutral-600">▼</span>
                </summary>
                <div className="px-3 pb-3 pt-2 border-t border-neutral-800">
                  <p className="text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">
                    {r.review_text}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
