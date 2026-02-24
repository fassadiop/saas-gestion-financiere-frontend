import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

  if (!BACKEND_URL) {
    return NextResponse.json(
      { error: "BACKEND_URL non définie" },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const page = searchParams.get("page") || "1";

  const authHeader = request.headers.get("authorization");

  const res = await fetch(
    `${BACKEND_URL}/admin-tenant/gerants/?page=${page}`,
    {
      headers: authHeader
        ? { Authorization: authHeader }
        : undefined,
    }
  );

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
