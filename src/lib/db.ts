import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";

export interface AccessRequestRecord {
  id: string;
  name: string;
  studio: string;
  email: string;
  role: string;
  format: string;
  logline: string;
  source: string;
  createdAt: string;
}

const LOCAL_FILE = path.join(process.cwd(), ".data", "access-requests.jsonl");

function getSupabaseConfig(): { url: string; serviceKey: string } | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();

  if (!url || !serviceKey) {
    return null;
  }
  return { url, serviceKey };
}

export async function insertAccessRequest(
  record: AccessRequestRecord,
): Promise<{ storage: "supabase" | "local" }> {
  const supabase = getSupabaseConfig();

  if (supabase) {
    const res = await fetch(`${supabase.url}/rest/v1/access_requests`, {
      method: "POST",
      headers: {
        apikey: supabase.serviceKey,
        Authorization: `Bearer ${supabase.serviceKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        id: record.id,
        name: record.name,
        studio: record.studio,
        email: record.email,
        role: record.role,
        format: record.format,
        logline: record.logline,
        source: record.source,
        created_at: record.createdAt,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `Supabase insert failed (${res.status}): ${detail || res.statusText}`,
      );
    }

    return { storage: "supabase" };
  }

  // Fallback for local development before cloud env vars are configured
  try {
    await mkdir(path.dirname(LOCAL_FILE), { recursive: true });
    await appendFile(LOCAL_FILE, `${JSON.stringify(record)}\n`, "utf8");
    return { storage: "local" };
  } catch {
    throw new Error(
      "Cloud database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment variables.",
    );
  }
}

export async function countAccessRequests(): Promise<{
  count: number;
  storage: "supabase" | "local";
}> {
  const supabase = getSupabaseConfig();

  if (supabase) {
    const res = await fetch(
      `${supabase.url}/rest/v1/access_requests?select=id`,
      {
        method: "GET",
        headers: {
          apikey: supabase.serviceKey,
          Authorization: `Bearer ${supabase.serviceKey}`,
          Prefer: "count=exact",
          Range: "0-0",
        },
        cache: "no-store",
      },
    );

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(
        `Supabase query failed (${res.status}): ${detail || res.statusText}`,
      );
    }

    const range = res.headers.get("content-range") || "";
    const totalStr = range.split("/")[1];
    const count = totalStr && totalStr !== "*" ? Number(totalStr) : 0;
    return { count: Number.isFinite(count) ? count : 0, storage: "supabase" };
  }

  try {
    const raw = await readFile(LOCAL_FILE, "utf8");
    const lines = raw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    return { count: lines.length, storage: "local" };
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
      return { count: 0, storage: "local" };
    }
    throw new Error(
      "Cloud database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment variables.",
    );
  }
}
