"use client";

import { useEffect, useState } from "react";

type CheckInForm = {
  sleep_hours: string;
  trained: boolean;
  training_note: string;
  social_interaction: boolean;
  social_description: string;
  agency_action: boolean;
  agency_description: string;
  mood: number;
  mind_note: string;
};

const empty: CheckInForm = {
  sleep_hours: "",
  trained: false,
  training_note: "",
  social_interaction: false,
  social_description: "",
  agency_action: false,
  agency_description: "",
  mood: 3,
  mind_note: "",
};

function toLocalDate(d: Date = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function TodayPage() {
  const today = toLocalDate();
  const [form, setForm] = useState<CheckInForm>(empty);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exists, setExists] = useState(false);

  useEffect(() => {
    fetch(`/api/checkins/${today}`)
      .then((r) => r.json())
      .then((data) => {
        if (data) {
          setExists(true);
          setForm({
            sleep_hours: String(data.sleep_hours),
            trained: !!data.trained,
            training_note: data.training_note ?? "",
            social_interaction: !!data.social_interaction,
            social_description: data.social_description ?? "",
            agency_action: !!data.agency_action,
            agency_description: data.agency_description ?? "",
            mood: data.mood,
            mind_note: data.mind_note ?? "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, [today]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/checkins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: today,
        sleep_hours: parseFloat(form.sleep_hours) || 0,
        trained: form.trained,
        training_note: form.training_note,
        social_interaction: form.social_interaction,
        social_description: form.social_description,
        agency_action: form.agency_action,
        agency_description: form.agency_description,
        mood: form.mood,
        mind_note: form.mind_note,
      }),
    });
    if (res.ok) {
      setSaved(true);
      setExists(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setSaving(false);
  }

  const set = (key: keyof CheckInForm, value: string | boolean | number) =>
    setForm((f) => ({ ...f, [key]: value }));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-neutral-500">
        Laden…
      </div>
    );
  }

  const dateLabel = new Date(today + "T00:00:00").toLocaleDateString("de-DE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="px-4 pt-6">
      <div className="mb-5">
        <h1 className="text-xl font-semibold">Anchor</h1>
        <p className="text-neutral-500 text-sm mt-0.5">{dateLabel}</p>
      </div>

      {saved && (
        <div className="mb-4 px-3 py-2 bg-green-900/40 border border-green-700 rounded text-green-400 text-sm">
          Gespeichert.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Sleep */}
        <div>
          <label className="block text-sm text-neutral-400 mb-1">
            Stunden geschlafen
          </label>
          <input
            type="number"
            min="0"
            max="24"
            step="0.5"
            required
            value={form.sleep_hours}
            onChange={(e) => set("sleep_hours", e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2.5 text-white text-base focus:outline-none focus:border-neutral-500"
            placeholder="7.5"
          />
        </div>

        {/* Trained */}
        <div>
          <label className="block text-sm text-neutral-400 mb-2">
            Heute trainiert?
          </label>
          <div className="flex gap-2">
            <YNButton
              value={form.trained}
              onTrue={() => set("trained", true)}
              onFalse={() => set("trained", false)}
            />
          </div>
          {form.trained && (
            <input
              type="text"
              maxLength={120}
              value={form.training_note}
              onChange={(e) => set("training_note", e.target.value)}
              className="mt-2 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-neutral-500"
              placeholder="Was genau? (optional)"
            />
          )}
        </div>

        {/* Social */}
        <div>
          <label className="block text-sm text-neutral-400 mb-2">
            Echte soziale Interaktion heute?
          </label>
          <YNButton
            value={form.social_interaction}
            onTrue={() => set("social_interaction", true)}
            onFalse={() => set("social_interaction", false)}
          />
          {form.social_interaction && (
            <input
              type="text"
              maxLength={120}
              value={form.social_description}
              onChange={(e) => set("social_description", e.target.value)}
              className="mt-2 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-neutral-500"
              placeholder="Mit wem / was?"
            />
          )}
        </div>

        {/* Agency */}
        <div>
          <label className="block text-sm text-neutral-400 mb-2">
            Agency-Aktion heute?
          </label>
          <YNButton
            value={form.agency_action}
            onTrue={() => set("agency_action", true)}
            onFalse={() => set("agency_action", false)}
          />
          {form.agency_action && (
            <input
              type="text"
              maxLength={120}
              value={form.agency_description}
              onChange={(e) => set("agency_description", e.target.value)}
              className="mt-2 w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2 text-white text-sm focus:outline-none focus:border-neutral-500"
              placeholder="Was konkret?"
            />
          )}
        </div>

        {/* Mood */}
        <div>
          <label className="block text-sm text-neutral-400 mb-2">
            Stimmung (1–5)
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => set("mood", n)}
                className={`flex-1 py-2.5 rounded text-base font-medium border transition-colors ${
                  form.mood === n
                    ? "bg-white text-black border-white"
                    : "bg-neutral-800 text-neutral-400 border-neutral-700 hover:border-neutral-500"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Mind */}
        <div>
          <label className="block text-sm text-neutral-400 mb-1">
            Was beschäftigt mich gerade wirklich?
          </label>
          <input
            type="text"
            maxLength={200}
            value={form.mind_note}
            onChange={(e) => set("mind_note", e.target.value)}
            className="w-full bg-neutral-800 border border-neutral-700 rounded px-3 py-2.5 text-white text-base focus:outline-none focus:border-neutral-500"
            placeholder="Ein Satz."
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-white text-black font-semibold rounded text-base hover:bg-neutral-200 disabled:opacity-50 transition-colors"
        >
          {saving ? "Speichern…" : exists ? "Aktualisieren" : "Speichern"}
        </button>
      </form>
    </div>
  );
}

function YNButton({
  value,
  onTrue,
  onFalse,
}: {
  value: boolean;
  onTrue: () => void;
  onFalse: () => void;
}) {
  return (
    <div className="flex gap-2 w-full">
      <button
        type="button"
        onClick={onTrue}
        className={`flex-1 py-2.5 rounded font-medium border transition-colors ${
          value
            ? "bg-white text-black border-white"
            : "bg-neutral-800 text-neutral-400 border-neutral-700 hover:border-neutral-500"
        }`}
      >
        Ja
      </button>
      <button
        type="button"
        onClick={onFalse}
        className={`flex-1 py-2.5 rounded font-medium border transition-colors ${
          !value
            ? "bg-white text-black border-white"
            : "bg-neutral-800 text-neutral-400 border-neutral-700 hover:border-neutral-500"
        }`}
      >
        Nein
      </button>
    </div>
  );
}
