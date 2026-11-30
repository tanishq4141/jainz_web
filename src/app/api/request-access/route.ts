import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { countAccessRequests, insertAccessRequest } from "@/lib/db";

interface AccessRequestPayload {
  name: string;
  studio: string;
  email: string;
  role: string;
  format: string;
  logline?: string;
  source?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  try {
    const count = countAccessRequests();
    return NextResponse.json({ ok: true, count });
  } catch (err) {
    console.error("Failed to query local database:", err);
    return NextResponse.json(
      { ok: false, error: "Database unavailable." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: Partial<AccessRequestPayload>;
  try {
    body = (await request.json()) as Partial<AccessRequestPayload>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const studio = typeof body.studio === "string" ? body.studio.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const role =
    typeof body.role === "string" && body.role.trim()
      ? body.role.trim()
      : "Producer / Studio head";
  const format =
    typeof body.format === "string" && body.format.trim()
      ? body.format.trim()
      : "Feature (90–180 min)";
  const logline = typeof body.logline === "string" ? body.logline.trim() : "";
  const source =
    typeof body.source === "string" && body.source.trim()
      ? body.source.trim()
      : "modal";

  if (!name || name.length < 2) {
    return NextResponse.json(
      { error: "Please enter your name." },
      { status: 400 },
    );
  }
  if (!studio || studio.length < 2) {
    return NextResponse.json(
      { error: "Please enter your studio or company name." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid work email address." },
      { status: 400 },
    );
  }

  const id = `REQ-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const createdAt = new Date().toISOString();

  try {
    insertAccessRequest({
      id,
      name,
      studio,
      email,
      role,
      format,
      logline,
      source,
      createdAt,
    });
  } catch (err) {
    console.error("Failed to save access request to SQLite:", err);
    return NextResponse.json(
      { error: "Could not save your request to the local database." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      ok: true,
      id,
      createdAt,
    },
    { status: 201 },
  );
}
