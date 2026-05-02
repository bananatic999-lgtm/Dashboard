import { NextResponse } from "next/server";
import db, { WeeklyReview } from "@/lib/db";

export async function GET() {
  const rows = db
    .prepare(`SELECT * FROM weekly_reviews ORDER BY week_start DESC LIMIT 12`)
    .all() as WeeklyReview[];
  return NextResponse.json(rows);
}
