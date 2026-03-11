import { NextRequest, NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");

  if (!sessionId) {
    return NextResponse.json({ connected: false });
  }

  const client = await clientPromise;
  const db = client.db();
  const integration = await db
    .collection("user_integrations")
    .findOne({ sessionId, provider: "gmail" });

  if (!integration) {
    return NextResponse.json({ connected: false });
  }

  return NextResponse.json({ connected: true, email: integration.email });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");

  if (!sessionId) {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }

  const client = await clientPromise;
  const db = client.db();
  await db
    .collection("user_integrations")
    .deleteOne({ sessionId, provider: "gmail" });

  return NextResponse.json({ success: true });
}
