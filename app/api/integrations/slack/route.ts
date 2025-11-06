import { type NextRequest, NextResponse } from "next/server";
import { ComposioClient } from "@/lib/composio-client";

export async function POST(request: NextRequest) {
  try {
    const { token, entityId } = await request.json();

    if (!token || !entityId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Store the Slack token securely
    const composio = new ComposioClient();
    const result = await composio.storeDirectToken({
      appId: "slack",
      entityId,
      token,
    });

    return NextResponse.json({ success: true, connectionId: result.connectionId });
  } catch (error) {
    console.error("Error connecting Slack integration:", error);
    return NextResponse.json({ error: "Failed to connect Slack" }, { status: 500 });
  }
}