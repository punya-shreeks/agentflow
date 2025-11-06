import { NextResponse } from "next/server"
import { triggerPipeline } from "@/lib/devops"

export const maxDuration = 20

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const ok = triggerPipeline(body?.id)
    return NextResponse.json({ ok })
  } catch (e) {
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}