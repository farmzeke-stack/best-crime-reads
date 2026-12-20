import { NextResponse } from "next/server";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function dbUnavailable() {
  return jsonError("The members database is not configured yet.", 503);
}
