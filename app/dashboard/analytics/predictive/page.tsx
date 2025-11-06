"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function PredictiveAnalyticsPage() {
  const forecasts = [
    { metric: "Messages next 7d", value: "~1,350", change: "+8%" },
    { metric: "Token spend next 7d", value: "$4.2", change: "+6%" },
    { metric: "Active users next 7d", value: "34", change: "+12%" },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Predictive Analytics</h1>
      <div className="grid md:grid-cols-3 gap-4">
        {forecasts.map((f) => (
          <Card key={f.metric}>
            <CardHeader><CardTitle className="text-sm">{f.metric}</CardTitle></CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{f.value}</div>
              <div className="text-xs text-muted-foreground">{f.change} vs prev week</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}