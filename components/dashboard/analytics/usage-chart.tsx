"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChartContainer, ChartLine, ChartTooltip, ChartXAxis, ChartYAxis } from "@/components/ui/chart"

// Mock data for demonstration
const dailyData = [
  { date: "2023-06-01", messages: 145, tokens: 12500, cost: 0.25 },
  { date: "2023-06-02", messages: 132, tokens: 11200, cost: 0.22 },
  { date: "2023-06-03", messages: 156, tokens: 13400, cost: 0.27 },
  { date: "2023-06-04", messages: 124, tokens: 10800, cost: 0.21 },
  { date: "2023-06-05", messages: 198, tokens: 16900, cost: 0.34 },
  { date: "2023-06-06", messages: 187, tokens: 15800, cost: 0.32 },
  { date: "2023-06-07", messages: 165, tokens: 14200, cost: 0.28 },
]

const weeklyData = [
  { date: "Week 1", messages: 980, tokens: 84000, cost: 1.68 },
  { date: "Week 2", messages: 1120, tokens: 96000, cost: 1.92 },
  { date: "Week 3", messages: 1050, tokens: 90000, cost: 1.80 },
  { date: "Week 4", messages: 1250, tokens: 107000, cost: 2.14 },
]

const monthlyData = [
  { date: "Jan", messages: 4200, tokens: 360000, cost: 7.20 },
  { date: "Feb", messages: 3800, tokens: 325000, cost: 6.50 },
  { date: "Mar", messages: 4500, tokens: 385000, cost: 7.70 },
  { date: "Apr", messages: 4100, tokens: 350000, cost: 7.00 },
  { date: "May", messages: 4800, tokens: 410000, cost: 8.20 },
  { date: "Jun", messages: 4400, tokens: 375000, cost: 7.50 },
]

export function UsageChart() {
  const [period, setPeriod] = useState("daily")
  
  const data = period === "daily" ? dailyData : period === "weekly" ? weeklyData : monthlyData
  
  const chartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        label: "Messages",
        data: data.map(item => item.messages),
        borderColor: "rgb(59, 130, 246)",
        backgroundColor: "rgba(59, 130, 246, 0.5)",
        tension: 0.3,
      },
    ],
  }
  
  const tokenChartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        label: "Tokens",
        data: data.map(item => item.tokens),
        borderColor: "rgb(139, 92, 246)",
        backgroundColor: "rgba(139, 92, 246, 0.5)",
        tension: 0.3,
      },
    ],
  }
  
  const costChartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        label: "Cost ($)",
        data: data.map(item => item.cost),
        borderColor: "rgb(34, 197, 94)",
        backgroundColor: "rgba(34, 197, 94, 0.5)",
        tension: 0.3,
      },
    ],
  }

  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Usage Analytics</CardTitle>
        <CardDescription>
          Track your message volume, token usage, and costs over time
        </CardDescription>
        <Tabs defaultValue="daily" className="w-full" onValueChange={setPeriod}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="px-2">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-[200px]">
            <ChartContainer
              config={{
                messages: {
                  label: 'Messages',
                  theme: {
                    light: '#3b82f6',
                    dark: '#3b82f6'
                  }
                }
              }}
            >
              <ChartLine 
                data={data.map(item => ({
                  date: item.date,
                  value: item.messages
                }))}
                dataKey="value"
                xAxisKey="date"
              >
                <ChartTooltip />
                <ChartXAxis dataKey="date" />
                <ChartYAxis />
              </ChartLine>
            </ChartContainer>
          </div>
          <div className="h-[200px]">
            <ChartContainer
              config={{
                tokens: {
                  label: 'Tokens',
                  theme: {
                    light: '#8b5cf6',
                    dark: '#8b5cf6'
                  }
                }
              }}
            >
              <ChartLine 
                data={data.map(item => ({
                  date: item.date,
                  value: item.tokens
                }))}
                dataKey="value"
                xAxisKey="date"
                stroke="#8b5cf6"
              >
                <ChartTooltip />
                <ChartXAxis dataKey="date" />
                <ChartYAxis />
              </ChartLine>
            </ChartContainer>
          </div>
          <div className="h-[200px]">
            <ChartContainer
              config={{
                cost: {
                  label: 'Cost ($)',
                  theme: {
                    light: '#22c55e',
                    dark: '#22c55e'
                  }
                }
              }}
            >
              <ChartLine 
                data={data.map(item => ({
                  date: item.date,
                  value: item.cost
                }))}
                dataKey="value"
                xAxisKey="date"
                stroke="#22c55e"
              >
                <ChartTooltip />
                <ChartXAxis dataKey="date" />
                <ChartYAxis />
               </ChartLine>
             </ChartContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}