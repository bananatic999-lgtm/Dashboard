"use client";

import { useEffect, useState } from "react";

type CheckIn = {
  id: number;
  date: string;
  sleep_hours: number;
  trained: number;
  training_note: string | null;
  social_interaction: number;
  social_description: string | null;
  agency_action: number;
  agency_description: string | null;
  mood: number;
  mind_note: string | null;
};

function moodLabel(n: number) {
  return ["", "●", "●●", "●●●", "●●●●", "●●●●●"][n] ?? "–";
}

function formatDate(dateStr: string) {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("de-DE", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function HistoryPage() {
  const [items, setItems] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/checkins")
      .then((r) => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-neutral-500">
        Laden…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="px-4 pt-6">
        <h1 className="text-xl font-semibold mb-4">Verlauf</h1>
        <p className="text-neutral-500 text-sm">Noch keine Einträge.</p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="text-xl font-semibold mb-4">Verlauf</h1>
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item.id} className="border border-neutral-800 rounded overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-3 py-3 text-left hover:bg-neutral-800/50 transition-colors"
              onClick={() =>
                setExpanded(expanded === item.id ? null : item.id)
              }
            >
              <div className="flex items-center gap-3">
                <span className="text-sm text-neutral-300 w-28 shrink-0">
                  {formatDate(item.date)}
                </span>
                <div className="flex gap-1.5 text-xs">
                  <Tag active={!!item.trained} label="T" />
                  <Tag active={!!item.social_interaction} label="S" />
                  <Tag active={!!item.agency_action} label="A" />
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>{item.sleep_hours}h</span>
                <span className="text-yellow-400 tracking-tighter">
                  {moodLabel(item.mood)}
                </span>
                <span className="text-neutral-600">
                  {expanded === item.id ? "▲" : "▼"}
                </span>
              </div>
            </button>

            {expanded === item.id && (
              <div className="px-3 pb-3 pt-1 border-t border-neutral-800 space-y-1.5 text-sm">
                <Row label="Schlaf" value={`${item.sleep_hours}h`} />
                <Row
                  label="Training"
                  value={
                    item.trained
                      ? item.training_note
                        ? `Ja – ${item.training_note}`
                        : "Ja"
                      : "Nein"
                  }
                />
                <Row
                  label="Sozial"
                  value={
                    item.social_interaction
                      ? item.social_description
                        ? `Ja – ${item.social_description}`
                        : "Ja"
                      : "Nein"
                  }
                />
                <Row
                  label="Agency"
                  value={
                    item.agency_action
                      ? item.agency_description
                        ? `Ja – ${item.agency_description}`
                        : "Ja"
                      : "Nein"
                  }
                />
                <Row label="Stimmung" value={`${item.mood}/5`} />
                {item.mind_note && (
                  <Row label="Gedanken" value={item.mind_note} />
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Tag({ active, label }: { active: boolean; label: string }) {
  return (
    <span
      className={`px-1.5 py-0.5 rounded text-xs font-mono ${
        active
          ? "bg-white text-black"
          : "bg-neutral-800 text-neutral-600 border border-neutral-700"
      }`}
    >
      {label}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="flex gap-2">
      <span className="text-neutral-500 w-20 shrink-0">{label}</span>
      <span className="text-neutral-300">{value}</span>
    </div>
  );
}
