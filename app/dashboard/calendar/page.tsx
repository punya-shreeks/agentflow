"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const events = [
  { id: "1", source: "Google Calendar", title: "Sprint Planning", time: "Mon 10:00" },
  { id: "2", source: "Jira", title: "Issue ABC-123 Due", time: "Tue 16:00" },
  { id: "3", source: "Confluence", title: "Doc Review", time: "Wed 14:30" },
]
const tasks = [
  { id: "t1", source: "Jira", title: "Implement DLP", due: "Thu" },
  { id: "t2", source: "Gmail", title: "Reply to stakeholder", due: "Fri" },
]

export default function CalendarPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Calendar & Tasks</h1>
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Upcoming Events</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {events.map(e => (
              <div key={e.id} className="flex items-center justify-between border-b py-2 last:border-0">
                <span>{e.title}</span>
                <span className="text-muted-foreground">{e.source} • {e.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {tasks.map(t => (
              <div key={t.id} className="flex items-center justify-between border-b py-2 last:border-0">
                <span>{t.title}</span>
                <span className="text-muted-foreground">{t.source} • Due {t.due}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}