import { NextRequest, NextResponse } from "next/server";
import db, { CheckIn } from "@/lib/db";

export async function GET() {
  const rows = db
    .prepare(
      `SELECT * FROM check_ins ORDER BY date DESC LIMIT 30`
    )
    .all() as CheckIn[];
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    date,
    sleep_hours,
    trained,
    training_note,
    social_interaction,
    social_description,
    agency_action,
    agency_description,
    mood,
    mind_note,
  } = body;

  const stmt = db.prepare(`
    INSERT INTO check_ins
      (date, sleep_hours, trained, training_note, social_interaction,
       social_description, agency_action, agency_description, mood, mind_note)
    VALUES
      (@date, @sleep_hours, @trained, @training_note, @social_interaction,
       @social_description, @agency_action, @agency_description, @mood, @mind_note)
    ON CONFLICT(date) DO UPDATE SET
      sleep_hours = excluded.sleep_hours,
      trained = excluded.trained,
      training_note = excluded.training_note,
      social_interaction = excluded.social_interaction,
      social_description = excluded.social_description,
      agency_action = excluded.agency_action,
      agency_description = excluded.agency_description,
      mood = excluded.mood,
      mind_note = excluded.mind_note
  `);

  stmt.run({
    date,
    sleep_hours,
    trained: trained ? 1 : 0,
    training_note: training_note || null,
    social_interaction: social_interaction ? 1 : 0,
    social_description: social_description || null,
    agency_action: agency_action ? 1 : 0,
    agency_description: agency_description || null,
    mood,
    mind_note: mind_note || null,
  });

  const row = db
    .prepare(`SELECT * FROM check_ins WHERE date = ?`)
    .get(date) as CheckIn;
  return NextResponse.json(row);
}
