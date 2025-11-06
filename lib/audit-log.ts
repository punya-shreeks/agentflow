// Simple client-side audit log stored in localStorage

export type AuditEventType =
  | "integration_connected"
  | "integration_disconnected"
  | "chat_message_submitted"
  | "dlp_scan_performed"
  | "workflow_saved"

export interface AuditEvent {
  id: string
  type: AuditEventType
  actor: { id: string; name?: string }
  target?: { id?: string; type?: string; name?: string }
  timestamp: string
  metadata?: Record<string, any>
}

const STORAGE_KEY = "agentflow_audit_logs"

export function addAuditEvent(event: Omit<AuditEvent, "id" | "timestamp">) {
  const logs = getAuditEvents()
  const record: AuditEvent = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    ...event,
  }
  logs.unshift(record)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(0, 1000)))
  return record
}

export function getAuditEvents(): AuditEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuditEvent[]) : []
  } catch {
    return []
  }
}

export function clearAuditLogs() {
  localStorage.removeItem(STORAGE_KEY)
}