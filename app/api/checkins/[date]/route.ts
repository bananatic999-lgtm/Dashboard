import { NextRequest, NextResponse } from "next/server";
import db, { CheckIn } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: { date: string } }
) {
  const row = db
    .prepare(`SELECT * FROM check_ins WHERE date = ?`)
    .get(params.date) as CheckIn | undefined;

  if (!row) return NextResponse.json(null);
  return NextResponse.json(row);
}
