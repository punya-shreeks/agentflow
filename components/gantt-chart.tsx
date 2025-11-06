"use client"

import { useMemo } from "react"

export interface GanttTask {
  id: string
  name: string
  start: Date
  end: Date
  color?: string
}

export function GanttChart({ tasks }: { tasks: GanttTask[] }) {
  const min = useMemo(() => Math.min(...tasks.map(t => t.start.getTime())), [tasks])
  const max = useMemo(() => Math.max(...tasks.map(t => t.end.getTime())), [tasks])
  const span = Math.max(1, max - min)
  
  // Generate stable offsets for tasks based on their index
  const taskOffsets = useMemo(() => 
    tasks.map((_, idx) => (idx * 35) % 120),
    [tasks.length]
  )

  return (
    <div className="w-full border rounded-md p-3 overflow-x-auto bg-card">
      <div className="relative h-40 min-w-[600px]">
        {tasks.map((t, idx) => {
          const left = ((t.start.getTime() - min) / span) * 100
          const width = ((t.end.getTime() - t.start.getTime()) / span) * 100
          return (
            <div key={t.id} className="absolute top-0 h-6" style={{ left: `${left}%`, width: `${width}%`, marginTop: `${taskOffsets[idx]}px` }}>
              <div className="h-6 rounded text-xs px-2 flex items-center" style={{ background: t.color || "#3b82f6", color: "white" }}>
                {t.name}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
