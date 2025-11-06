"use client"

import { WorkflowBuilder } from "@/components/workflow/workflow-builder"

export default function WorkflowPage() {
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between p-4 border-b">
        <h1 className="text-xl font-semibold">Visual Workflow Builder</h1>
      </div>
      <div className="flex-1 overflow-hidden">
        <WorkflowBuilder />
      </div>
    </div>
  )
}