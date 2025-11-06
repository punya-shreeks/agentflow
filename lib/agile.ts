// Agile planning utilities: estimation, prioritization, dependency forecasting (heuristics)

export interface BacklogItem {
  id: string
  title: string
  description?: string
  labels?: string[]
  dependencies?: string[]
}

export interface EstimationResult {
  points: number
  confidence: number // 0-1
  priority: "high" | "medium" | "low"
  suggestedSprint?: string
  risks: string[]
  suggestedDependencies: string[]
}

export function estimateStory(item: BacklogItem): EstimationResult {
  const text = `${item.title} ${item.description || ""}`.toLowerCase()
  let points = 3
  let conf = 0.6
  const risks: string[] = []

  if (/auth|security|oauth|encryption/.test(text)) { points += 3; risks.push("security complexity") }
  if (/integration|api|third[- ]party/.test(text)) { points += 2; risks.push("external dependency") }
  if (/ui|ux|design/.test(text)) { points += 1 }
  if (/3d|visualization|graphics/.test(text)) { points += 3; risks.push("graphics complexity") }
  if (/performance|optimi[sz]e|scal/.test(text)) { points += 2; risks.push("perf risk") }

  points = Math.min(13, Math.max(1, points))
  const priority = /urgent|customer|sla|regulatory|compliance/.test(text) ? "high" : points >= 8 ? "medium" : "low"
  const suggestedSprint = priority === "high" ? "Next" : "Soon"

  const suggestedDependencies: string[] = []
  if (/jira|issue|ticket|board/.test(text)) suggestedDependencies.push("Jira Integration")
  if (/confluence|docs|wiki/.test(text)) suggestedDependencies.push("Confluence Setup")
  if (/calendar|meet/.test(text)) suggestedDependencies.push("Calendar Integration")

  return { points, confidence: conf, priority, suggestedSprint, risks, suggestedDependencies }
}

export function forecastDependencies(items: BacklogItem[]): Record<string, string[]> {
  const map: Record<string, string[]> = {}
  for (const it of items) {
    map[it.id] = new Set([...(it.dependencies || [])]).size ? (it.dependencies || []) : estimateStory(it).suggestedDependencies
  }
  return map
}