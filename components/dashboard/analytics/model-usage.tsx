"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartTooltip, ChartPie } from "@/components/ui/chart"

// Mock data for demonstration
const modelUsageData = {
  labels: ['Claude Sonnet', 'Claude Opus', 'GPT-4o', 'Llama 3', 'Mistral'],
  datasets: [
    {
      label: 'Usage %',
      data: [35, 25, 20, 12, 8],
      backgroundColor: [
        'rgba(59, 130, 246, 0.7)',
        'rgba(139, 92, 246, 0.7)',
        'rgba(34, 197, 94, 0.7)',
        'rgba(245, 158, 11, 0.7)',
        'rgba(239, 68, 68, 0.7)',
      ],
      borderColor: [
        'rgb(59, 130, 246)',
        'rgb(139, 92, 246)',
        'rgb(34, 197, 94)',
        'rgb(245, 158, 11)',
        'rgb(239, 68, 68)',
      ],
      borderWidth: 1,
    },
  ],
}

export function ModelUsage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Model Usage</CardTitle>
        <CardDescription>
          Distribution of usage across different AI models
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ChartContainer
            config={{
              models: {
                label: 'Models',
                theme: {
                  light: '#3b82f6',
                  dark: '#3b82f6'
                }
              }
            }}
          >
            <ChartPie
              data={modelUsageData.datasets[0].data.map((value, index) => ({
                name: modelUsageData.labels[index],
                value: value,
                fill: modelUsageData.datasets[0].backgroundColor[index]
              }))}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
            >
              <ChartTooltip />
              <ChartLegend layout="vertical" align="right" verticalAlign="middle" />
            </ChartPie>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  )
}