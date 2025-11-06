// Smart notification filtering (heuristic)
import { prioritizeMessage } from "./prioritization"

export interface NotificationItem {
  id: string
  content: string
  createdAt: number
}

const STORE = "agentflow_notifications"

export function addNotification(n: NotificationItem) {
  const all = getNotifications()
  const exists = all.find((x) => x.id === n.id)
  const next = exists ? all.map((x) => (x.id === n.id ? n : x)) : [n, ...all]
  localStorage.setItem(STORE, JSON.stringify(next.slice(0, 200)))
}

export function getNotifications(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? (JSON.parse(raw) as NotificationItem[]) : []
  } catch {
    return []
  }
}

export function clearNotifications() {
  localStorage.removeItem(STORE)
}

export function filterNotifications(items: NotificationItem[]): NotificationItem[] {
  const now = Date.now()
  return items
    .map((it) => ({ it, pr: prioritizeMessage(it.content) }))
    .filter(({ it }) => now - it.createdAt < 7 * 24 * 60 * 60 * 1000) // last 7 days
    .sort((a, b) => b.pr.score - a.pr.score)
    .slice(0, 50)
    .map(({ it }) => it)
}