import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const HEADERS = { "Cache-Control": "no-store" };

export async function GET() {
  const base = process.env.CMS_URL?.replace(/\/+$/, "");
  if (base == null || base === "") {
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }

  try {
    const response = await fetch(`${base}/server/ping`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return NextResponse.json(
      { ok: response.ok },
      { status: response.ok ? 200 : 503, headers: HEADERS },
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 503, headers: HEADERS });
  }
}
