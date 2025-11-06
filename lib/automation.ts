// Simple client-side automation engine (triggers -> actions)
import { getAuditEvents } from "./audit-log"
import { addNotification } from "./notifications"

export type AutomationRuleId = string

export interface AutomationRule {
  id: AutomationRuleId
  name: string
  enabled: boolean
  description?: string
}

const KEY = "agentflow_automation_rules"

export function getDefaultRules(): AutomationRule[] {
  return [
    {
      id: "notify-integration-events",
      name: "Notify on integration connect/disconnect",
      enabled: true,
      description: "Creates a notification whenever an integration is connected or disconnected.",
    },
    {
      id: "notify-workflow-saved",
      name: "Notify when a workflow is saved",
      enabled: true,
      description: "Creates a notification when a workflow is saved in the builder.",
    },
  ]
}

export function loadRules(): AutomationRule[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return getDefaultRules()
    const parsed = JSON.parse(raw) as AutomationRule[]
    // merge with defaults
    const defaults = getDefaultRules()
    const map = new Map(defaults.map((d) => [d.id, d]))
    for (const r of parsed) map.set(r.id, { ...map.get(r.id), ...r })
    return Array.from(map.values())
  } catch {
    return getDefaultRules()
  }
}

export function saveRules(rules: AutomationRule[]) {
  localStorage.setItem(KEY, JSON.stringify(rules))
}

export interface AutomationResult {
  executed: number
}

export function runAutomations(): AutomationResult {
  const rules = loadRules()
  const enabled = new Set(rules.filter((r) => r.enabled).map((r) => r.id))
  let executed = 0

  const audits = getAuditEvents()
  for (const ev of audits.slice(0, 200)) {
    if (enabled.has("notify-integration-events") && (ev.type === "integration_connected" || ev.type === "integration_disconnected")) {
      addNotification({
        id: `n-${ev.id}`,
        content: `${ev.type === "integration_connected" ? "Connected" : "Disconnected"} ${ev.target?.name || ev.target?.id || "integration"}`,
        createdAt: Date.now(),
      })
      executed++
    }
    if (enabled.has("notify-workflow-saved") && ev.type === "workflow_saved") {
      addNotification({ id: `n-${ev.id}`, content: `Workflow saved (${ev.target?.name || ev.target?.id || "workflow"})`, createdAt: Date.now() })
      executed++
    }
  }

  return { executed }
}