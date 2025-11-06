"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { estimateStory, forecastDependencies, type BacklogItem } from "@/lib/agile"
import { GanttChart, type GanttTask } from "@/components/gantt-chart"

export default function PlanningPage() {
  const [items, setItems] = useState<BacklogItem[]>([])
  const [title, setTitle] = useState("")
  const [desc, setDesc] = useState("")

  const addItem = () => {
    if (!title.trim()) return
    const id = `item-${Date.now()}`
    setItems(prev => [...prev, { id, title, description: desc }])
    setTitle("")
    setDesc("")
  }

  const estimates = items.map(i => ({ id: i.id, est: estimateStory(i) }))
  const deps = forecastDependencies(items)

  // Compute tasks with memoized base time to avoid Date.now() during render
  const tasks: GanttTask[] = (() => {
    const now = Date.now()
    return estimates.map((e, idx) => {
      const days = Math.max(1, Math.ceil(e.est.points / 3))
      const start = new Date(now + idx * 24 * 60 * 60 * 1000)
      const end = new Date(start.getTime() + days * 24 * 60 * 60 * 1000)
      return { id: e.id, name: items[idx].title, start, end, color: e.est.priority === "high" ? "#ef4444" : e.est.priority === "medium" ? "#f59e0b" : "#10b981" }
    })
  })()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Predictive Sprint Planning</h1>
      <Card>
        <CardHeader>
          <CardTitle>Add Backlog Item</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input placeholder="Story title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Textarea placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
          <Button onClick={addItem}>Add</Button>
        </CardContent>
      </Card>

      {items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Estimates & Priorities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {items.map((it, i) => (
                <div key={it.id} className="flex items-start justify-between gap-4 border-b py-2">
                  <div className="flex-1">
                    <div className="font-medium">{it.title}</div>
                    <div className="text-muted-foreground">{it.description}</div>
                  </div>
                  <div className="w-56 text-right">
                    <div>{estimates[i].est.points} pts ({Math.round(estimates[i].est.confidence*100)}% conf)</div>
                    <div className="capitalize">Priority: {estimates[i].est.priority}</div>
                    {deps[it.id]?.length ? (
                      <div className="text-xs text-muted-foreground">Depends on: {deps[it.id].join(", ")}</div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {tasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Dynamic Gantt</CardTitle>
          </CardHeader>
          <CardContent>
            <GanttChart tasks={tasks} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}