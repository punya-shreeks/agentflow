"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { loadRules, saveRules, runAutomations, type AutomationRule } from "@/lib/automation"
import { getNotifications, clearNotifications } from "@/lib/notifications"

export default function AutomationPage() {
  const [rules, setRules] = useState<AutomationRule[]>(() => loadRules())
  const [lastRun, setLastRun] = useState<string>("")
  const [notifs, setNotifs] = useState(() => getNotifications())

  const toggle = (id: string) => {
    const next = rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    setRules(next)
    saveRules(next)
  }

  const run = () => {
    const res = runAutomations()
    setLastRun(`Executed ${res.executed} actions at ${new Date().toLocaleTimeString()}`)
    setNotifs(getNotifications())
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Automation Center</h1>
      <Card>
        <CardHeader><CardTitle>Rules</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {rules.map((r) => (
            <div key={r.id} className="flex items-center justify-between border-b py-2 last:border-0">
              <div>
                <div className="font-medium text-sm">{r.name}</div>
                <div className="text-xs text-muted-foreground">{r.description}</div>
              </div>
              <Button size="sm" variant={r.enabled ? "default" : "outline"} onClick={() => toggle(r.id)}>{r.enabled ? "Enabled" : "Enable"}</Button>
            </div>
          ))}
          <div className="flex items-center gap-2 pt-2">
            <Button size="sm" onClick={run}>Run automations</Button>
            {lastRun && <div className="text-xs text-muted-foreground">{lastRun}</div>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Notifications</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => { clearNotifications(); setNotifs([]) }}>Clear</Button>
            <Button size="sm" variant="outline" onClick={() => setNotifs(getNotifications())}>Refresh</Button>
          </div>
          {notifs.length === 0 && <div className="text-muted-foreground text-sm">No notifications.</div>}
          {notifs.map(n => (
            <div key={n.id} className="border-b py-2 last:border-0">{n.content}</div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}