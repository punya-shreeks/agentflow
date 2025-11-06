import { NextResponse } from "next/server"
import { listPipelines } from "@/lib/devops"

export const maxDuration = 20

export async function GET() {
  try {
    // TODO: extend with Composio-backed pipelines when available
    const items = listPipelines()
    return NextResponse.json({ pipelines: items })
  } catch (e) {
    return NextResponse.json({ pipelines: [] }, { status: 200 })
  }
}