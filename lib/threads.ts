// Simple thread storage for message replies using localStorage

export interface ThreadMessage {
  id: string
  parentId: string
  role: "user" | "assistant"
  content: string
  timestamp: string
}

const KEY = "agentflow_threads"

function readAll(): ThreadMessage[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as ThreadMessage[]) : []
  } catch {
    return []
  }
}

function writeAll(items: ThreadMessage[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(-2000)))
}

export function getThread(parentId: string): ThreadMessage[] {
  return readAll().filter((m) => m.parentId === parentId)
}

export function addThreadMessage(parentId: string, role: "user" | "assistant", content: string): ThreadMessage {
  const msg: ThreadMessage = {
    id: `tmsg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    parentId,
    role,
    content,
    timestamp: new Date().toISOString(),
  }
  const all = readAll()
  all.push(msg)
  writeAll(all)
  return msg
}