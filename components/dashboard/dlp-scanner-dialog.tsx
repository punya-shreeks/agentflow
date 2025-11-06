"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Shield, AlertTriangle, Check } from "lucide-react"
import { scanForSensitiveData, redactSensitiveData, type DLPScanResult, SensitiveDataType } from "@/lib/dlp-scanner"

interface DLPScannerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  messageContent: string
  onSend: (text: string) => void
}

export function DLPScannerDialog({ open, onOpenChange, messageContent, onSend }: DLPScannerDialogProps) {
  const [scanResult, setScanResult] = useState<DLPScanResult | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  
  // Perform scan when dialog opens
  React.useEffect(() => {
    if (open && messageContent) {
      setIsScanning(true)
      // Simulate AI processing time
      setTimeout(() => {
        const result = scanForSensitiveData(messageContent)
        setScanResult(result)
        setIsScanning(false)
      }, 1000)
    } else {
      setScanResult(null)
    }
  }, [open, messageContent])
  
  const handleRedactAndSend = () => {
    if (!scanResult) return
    const redactedText = redactSensitiveData(messageContent, scanResult.detections)
    onSend(redactedText)
    onOpenChange(false)
  }

  const handleSendAnyway = () => {
    onSend(messageContent)
    onOpenChange(false)
  }
  
  const getTypeLabel = (type: SensitiveDataType) => {
    switch (type) {
      case SensitiveDataType.CreditCard:
        return "Credit Card"
      case SensitiveDataType.SSN:
        return "SSN"
      case SensitiveDataType.Email:
        return "Email"
      case SensitiveDataType.PhoneNumber:
        return "Phone Number"
      case SensitiveDataType.Password:
        return "Password"
      case SensitiveDataType.APIKey:
        return "API Key"
      case SensitiveDataType.IPAddress:
        return "IP Address"
      case SensitiveDataType.PersonalIdentifier:
        return "Personal ID"
      default:
        return type
    }
  }
  
  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8) return "bg-red-500"
    if (confidence > 0.5) return "bg-yellow-500"
    return "bg-blue-500"
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            AI-Driven DLP Scan
          </DialogTitle>
          <DialogDescription>
            Scanning your message for sensitive information before sending.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          {isScanning ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="mt-4 text-sm text-muted-foreground">Scanning for sensitive data...</p>
            </div>
          ) : scanResult ? (
            <>
              {scanResult.hasSensitiveData ? (
                <Alert variant="destructive" className="mb-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Sensitive information detected in your message.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert className="mb-4 border-green-500 text-green-500">
                  <Check className="h-4 w-4" />
                  <AlertDescription>
                    No sensitive information detected.
                  </AlertDescription>
                </Alert>
              )}
              
              {scanResult.detections.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-medium">Detected sensitive data:</h3>
                  <div className="space-y-2">
                    {scanResult.detections.map((detection, index) => (
                      <div key={index} className="rounded-md border p-3">
                        <div className="flex items-center justify-between">
                          <Badge variant="outline">{getTypeLabel(detection.type)}</Badge>
                          <Badge className={getConfidenceColor(detection.confidence)}>
                            {Math.round(detection.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        <p className="mt-2 text-sm font-mono bg-muted p-2 rounded">
                          {detection.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
        
        <DialogFooter className="flex sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isScanning}
          >
            Cancel
          </Button>
          <div className="flex gap-2">
            {scanResult?.hasSensitiveData && (
              <Button
                type="button"
                variant="default"
                onClick={handleRedactAndSend}
                disabled={isScanning}
              >
                Redact & Send
              </Button>
            )}
            <Button
              type="button"
              variant={scanResult?.hasSensitiveData ? "outline" : "default"}
              onClick={handleSendAnyway}
              disabled={isScanning}
            >
              {scanResult?.hasSensitiveData ? "Send Anyway" : "Send Message"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}