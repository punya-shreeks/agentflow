// Simple email outbox stored locally
export interface EmailMessage {
  id: string
  to: string
  subject: string
  body: string
  timestamp: string
}

const OUTBOX_KEY = "agentflow_outbox"

export function sendEmail(to: string, subject: string, body: string): EmailMessage {
  const msg: EmailMessage = {
    id: `mail-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    to,
    subject,
    body,
    timestamp: new Date().toISOString(),
  }
  const all = getOutbox()
  all.unshift(msg)
  localStorage.setItem(OUTBOX_KEY, JSON.stringify(all.slice(0, 500)))
  return msg
}

export function getOutbox(): EmailMessage[] {
  try {
    const raw = localStorage.getItem(OUTBOX_KEY)
    return raw ? (JSON.parse(raw) as EmailMessage[]) : []
  } catch {
    return []
  }
}

export function clearOutbox() {
  localStorage.removeItem(OUTBOX_KEY)
}