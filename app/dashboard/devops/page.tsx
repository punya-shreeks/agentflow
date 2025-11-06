"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function DevOpsPage() {
  const [items, setItems] = useState<Array<{id:string; name:string; provider:string; status:string}>>([])
  const [loading, setLoading] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const r = await fetch("/api/devops/pipelines")
      const j = await r.json()
      setItems(j.pipelines || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const trigger = async (id: string) => {
    await fetch("/api/devops/trigger", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
    load()
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">CI/CD & Docs</h1>
      <Card>
        <CardHeader><CardTitle>Pipelines</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {loading && <div className="text-muted-foreground text-sm">Loading…</div>}
          {items.map(p => (
            <div key={p.id} className="flex items-center justify-between border-b py-2 last:border-0">
              <span>{p.name} • {p.provider}</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">{p.status}</span>
                <Button size="sm" variant="outline" onClick={() => trigger(p.id)}>Trigger</Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
