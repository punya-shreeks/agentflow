"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { summarizeConversation } from "@/lib/summarization"

export default function MeetingsPage() {
  const [transcript, setTranscript] = useState("")
  const [summary, setSummary] = useState("")

  const handleSummarize = () => {
    const messages = transcript.trim()
      ? [{ id: "1", role: "user" as const, content: transcript, createdAt: new Date() }]
      : []
    setSummary(summarizeConversation(messages as any))
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Meeting Assistant</h1>
      <Card>
        <CardHeader>
          <CardTitle>Transcript</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea placeholder="Paste meeting transcript here..." value={transcript} onChange={(e) => setTranscript(e.target.value)} className="min-h-[180px]" />
          <Button onClick={handleSummarize}>Generate Key Points & Action Items</Button>
          {summary && (
            <div className="prose prose-sm max-w-none mt-4" dangerouslySetInnerHTML={{ __html: summary.replace(/\n/g, '<br/>') }} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}