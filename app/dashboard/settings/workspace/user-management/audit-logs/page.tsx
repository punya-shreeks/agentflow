"use client"

import { useEffect, useState } from "react"
import { getAuditEvents, clearAuditLogs, type AuditEvent } from "@/lib/audit-log"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function AuditLogsPage() {
  const [events, setEvents] = useState<AuditEvent[]>(() => getAuditEvents())

  const handleRefresh = () => setEvents(getAuditEvents())
  const handleClear = () => {
    clearAuditLogs()
    setEvents([])
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Audit Logs</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh}>Refresh</Button>
          <Button variant="destructive" onClick={handleClear}>Clear</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {events.length === 0 && (
              <div className="text-sm text-muted-foreground">No audit events yet.</div>
            )}
            {events.map((e) => (
              <div key={e.id} className="grid grid-cols-[180px,160px,1fr] gap-4 py-2 border-b last:border-0">
                <div className="text-xs text-muted-foreground">
                  {new Date(e.timestamp).toLocaleString()}
                </div>
                <div className="text-sm font-medium">{e.type}</div>
                <div className="text-sm text-muted-foreground truncate">
                  actor={e.actor.id} target={e.target?.type ?? "-"}:{e.target?.id ?? "-"}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}