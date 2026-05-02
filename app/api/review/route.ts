import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import db, { CheckIn, WeeklyReview } from "@/lib/db";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function getMonday(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split("T")[0];
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const weekStart: string = body.week_start ?? getMonday(new Date());

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekEndStr = weekEnd.toISOString().split("T")[0];

  const checkIns = db
    .prepare(
      `SELECT * FROM check_ins WHERE date >= ? AND date <= ? ORDER BY date ASC`
    )
    .all(weekStart, weekEndStr) as CheckIn[];

  if (checkIns.length === 0) {
    return NextResponse.json(
      { error: "No check-ins found for this week" },
      { status: 400 }
    );
  }

  const context = checkIns
    .map((c) => {
      const lines = [
        `Datum: ${c.date}`,
        `Schlaf: ${c.sleep_hours}h`,
        `Training: ${c.trained ? "Ja" : "Nein"}${c.training_note ? ` (${c.training_note})` : ""}`,
        `Soziale Interaktion: ${c.social_interaction ? "Ja" : "Nein"}${c.social_description ? ` – ${c.social_description}` : ""}`,
        `Agency-Aktion: ${c.agency_action ? "Ja" : "Nein"}${c.agency_description ? ` – ${c.agency_description}` : ""}`,
        `Stimmung: ${c.mood}/5`,
        `Gedanken: ${c.mind_note || "–"}`,
      ];
      return lines.join("\n");
    })
    .join("\n\n");

  const message = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 400,
    system:
      "You are a direct, honest accountability partner for Paul, a 19yo German student. No softening, no therapy-speak, no validation-seeking. Identify patterns, call out avoidance, name one concrete thing to focus on next week. Max 200 words. Reply in German.",
    messages: [
      {
        role: "user",
        content: `Hier sind meine Check-ins für die Woche vom ${weekStart} bis ${weekEndStr}:\n\n${context}\n\nGib mir dein ehrliches Feedback.`,
      },
    ],
  });

  const reviewText =
    message.content[0].type === "text" ? message.content[0].text : "";

  db.prepare(
    `INSERT INTO weekly_reviews (week_start, review_text)
     VALUES (?, ?)
     ON CONFLICT(week_start) DO UPDATE SET review_text = excluded.review_text, created_at = datetime('now')`
  ).run(weekStart, reviewText);

  return NextResponse.json({ week_start: weekStart, review_text: reviewText });
}
