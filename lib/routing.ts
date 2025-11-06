// Smart message routing heuristics
import { prioritizeMessage } from "./prioritization"

export type Route = "default" | "webSearch" | "deepResearch" | "image" | "canvas"

export interface RoutingDecision {
  route: Route
  reasons: string[]
  confidence: number // 0-1
}

export function decideRoute(input: string): RoutingDecision {
  const text = (input || "").toLowerCase()
  const pr = prioritizeMessage(text)
  const reasons: string[] = [...pr.reasons]
  let route: Route = "default"
  let conf = 0.4

  if (/^draw|sketch|diagram|whiteboard|mind\s?map/.test(text)) {
    route = "canvas"
    reasons.push("canvas-intent")
    conf = 0.7
  }
  if (/(generate|create) (an? )?image|logo|icon|picture/.test(text)) {
    route = "image"
    reasons.push("image-intent")
    conf = 0.75
  }
  if (/(search|find|look up|google|latest|news|today|202[0-9]|202[0-9]-)/.test(text)) {
    route = "webSearch"
    reasons.push("freshness-intent")
    conf = 0.8
  }
  if (/in-depth|sources|references|compare|benchmark|survey|state of the art|sota/.test(text)) {
    route = "deepResearch"
    reasons.push("research-intent")
    conf = 0.8
  }

  // Escalate for high priority
  if (pr.priority === "high" && route === "default") {
    route = "deepResearch"
    reasons.push("high-priority-escalation")
    conf = Math.max(conf, 0.6)
  }

  return { route, reasons, confidence: conf }
}