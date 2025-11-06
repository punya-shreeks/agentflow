"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { scanForSensitiveData, redactSensitiveData } from "@/lib/dlp-scanner"
import { getAuditEvents } from "@/lib/audit-log"

export default function ComplianceDashboard() {
  const [text, setText] = useState("")
  const [redacted, setRedacted] = useState("")
  const [detections, setDetections] = useState(0)

  const runScan = () => {
    const res = scanForSensitiveData(text)
    setDetections(res.detections.length)
    setRedacted(redactSensitiveData(text, res.detections))
  }

  const auditCount = getAuditEvents().length

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Compliance Dashboard</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader><CardTitle>Audit Events</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{auditCount}</div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Last Scan Detections</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{detections}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>DLP Scan</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Paste text containing potential sensitive data" value={text} onChange={(e) => setText(e.target.value)} />
          <Button onClick={runScan}>Scan & Redact</Button>
          {redacted && (
            <div className="text-sm mt-2 p-3 rounded border bg-muted/30 whitespace-pre-wrap">{redacted}</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}