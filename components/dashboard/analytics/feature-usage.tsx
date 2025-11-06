"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartBar, ChartTooltip } from "@/components/ui/chart"

// Mock data for demonstration
const featureUsageData = {
  labels: ['Chat', 'Web Search', 'File Analysis', 'Image Generation', 'Translation', 'Workflow'],
  datasets: [
    {
      label: 'Usage Count',
      data: [450, 280, 220, 180, 120, 90],
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 1,
    },
  ],
}

export function FeatureUsage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Feature Usage</CardTitle>
        <CardDescription>
          Most frequently used features in the platform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ChartContainer
            config={{
              features: {
                label: 'Features',
                theme: {
                  light: '#3b82f6',
                  dark: '#3b82f6'
                }
              }
            }}
          >
            <ChartBar
              data={featureUsageData.labels.map((label, index) => ({
                name: label,
                value: featureUsageData.datasets[0].data[index]
              }))}
              dataKey="value"
              nameKey="name"
            >
              <ChartTooltip />
            </ChartBar>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  )
}