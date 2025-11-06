// AI-based message prioritization (heuristic)
// Scores messages and assigns a priority label for triage/routing

export type Priority = "high" | "medium" | "low"

export interface PriorityResult {
  score: number // 0-100
  priority: Priority
  reasons: string[]
}

const KEYWORD_WEIGHTS: Record<string, number> = {
  urgent: 30,
  asap: 30,
  immediately: 25,
  critical: 25,
  blocker: 25,
  outage: 35,
  down: 30,
  sev1: 35,
  incident: 30,
  bug: 15,
  error: 15,
  fail: 15,
  escalate: 20,
  escalation: 20,
  deadline: 20,
  due: 15,
  today: 10,
  tomorrow: 8,
  production: 20,
  prod: 15,
  security: 25,
  compliance: 20,
}

export function prioritizeMessage(content: string): PriorityResult {
  const text = (content || "").toLowerCase()
  let score = 0
  const reasons: string[] = []

  // Keyword-based scoring
  for (const [kw, weight] of Object.entries(KEYWORD_WEIGHTS)) {
    if (text.includes(kw)) {
      score += weight
      reasons.push(`keyword:${kw}`)
    }
  }

  // Mentions and task indicators
  if (/@[\w-]+/.test(text)) {
    score += 10
    reasons.push("mention")
  }
  if (/\b(pr|jira|ticket|task|issue)\b/.test(text)) {
    score += 10
    reasons.push("work-item")
  }

  // Length and punctuation heuristics
  const len = text.length
  if (len > 200) score += 5
  if (/[!]{2,}/.test(text)) score += 10

  // Clamp and map
  score = Math.max(0, Math.min(100, score))
  let priority: Priority = "low"
  if (score >= 50) priority = "high"
  else if (score >= 20) priority = "medium"

  return { score, priority, reasons }
}