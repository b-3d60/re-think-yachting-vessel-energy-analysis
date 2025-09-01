"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { toast } from "@/components/ui/use-toast"
import { Share, Copy, Check, Save, Link } from "lucide-react"
import { generateAnalysisToken } from "@/lib/analysis-token"
import type { DateRange } from "react-day-picker"
import type { AnalysisState } from "@/lib/types"

interface ShareAnalysisProps {
  vesselIds: string[]
  dateRange?: DateRange
  analysisType: "individual" | "portfolio"
  temperatureThreshold?: number
}

export default function ShareAnalysis({
  vesselIds,
  dateRange,
  analysisType,
  temperatureThreshold,
}: ShareAnalysisProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [analysisName, setAnalysisName] = useState("")
  const [shareUrl, setShareUrl] = useState("")
  const [isCopied, setIsCopied] = useState(false)

  const handleGenerateToken = () => {
    if (!analysisName.trim()) {
      toast({
        title: "Analysis name required",
        description: "Please enter a name for your analysis",
        variant: "destructive",
      })
      return
    }

    if (!dateRange?.from || !dateRange?.to) {
      toast({
        title: "Date range required",
        description: "Please select a date range for your analysis",
        variant: "destructive",
      })
      return
    }

    const analysisState: Omit<AnalysisState, "id" | "createdAt"> = {
      name: analysisName,
      vesselIds,
      dateRange: {
        from: dateRange.from.toISOString(),
        to: dateRange.to.toISOString(),
      },
      analysisType,
      temperatureThreshold,
    }

    const token = generateAnalysisToken(analysisState)

    // Create a shareable URL
    const baseUrl = window.location.origin
    const url = `${baseUrl}/analysis/${token}`
    setShareUrl(url)

    toast({
      title: "Analysis saved",
      description: "Your analysis has been saved and can now be shared",
    })
  }

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)

      toast({
        title: "URL copied",
        description: "The shareable URL has been copied to your clipboard",
      })
    } catch (error) {
      console.error("Failed to copy URL:", error)
      toast({
        title: "Failed to copy URL",
        description: "Please copy the URL manually",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 glassmorphism border-primary/20 hover:border-primary/50"
        >
          <Share className="h-4 w-4 text-primary" />
          Share Analysis
        </Button>
      </DialogTrigger>
      <DialogContent className="web3-card border-primary/20">
        <DialogHeader>
          <DialogTitle className="font-display web3-gradient-text">Share Analysis</DialogTitle>
          <DialogDescription>Generate a shareable link to this analysis that you can send to others.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <label htmlFor="analysis-name" className="text-sm font-medium font-mono">
              Analysis Name
            </label>
            <Input
              id="analysis-name"
              placeholder="Enter a name for this analysis"
              value={analysisName}
              onChange={(e) => setAnalysisName(e.target.value)}
              className="glassmorphism border-primary/20 focus:border-primary/50"
            />
          </div>

          {shareUrl ? (
            <div className="grid gap-2">
              <label className="text-sm font-medium font-mono">Shareable Link</label>
              <div className="flex items-center gap-2">
                <Input
                  value={shareUrl}
                  readOnly
                  className="flex-1 glassmorphism border-primary/20 font-mono text-primary"
                />
                <Button size="icon" onClick={handleCopyUrl} className="web3-button">
                  {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground flex items-center">
                <Link className="h-3 w-3 mr-1 text-primary" />
                Anyone with this link can view your analysis.
              </p>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground glassmorphism p-3 rounded-md">
              {vesselIds.length === 0 ? (
                <p>Please select at least one vessel to share analysis.</p>
              ) : (
                <p>
                  You are about to share an analysis with{" "}
                  <span className="text-primary font-mono">{vesselIds.length}</span> vessel(s) for the period{" "}
                  <span className="text-primary font-mono">
                    {dateRange?.from ? new Date(dateRange.from).toLocaleDateString() : "N/A"}
                  </span>
                  to{" "}
                  <span className="text-primary font-mono">
                    {dateRange?.to ? new Date(dateRange.to).toLocaleDateString() : "N/A"}
                  </span>
                  .
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          {!shareUrl ? (
            <Button
              onClick={handleGenerateToken}
              disabled={vesselIds.length === 0 || !analysisName.trim()}
              className="web3-button"
            >
              <Save className="mr-2 h-4 w-4" />
              Generate Shareable Link
            </Button>
          ) : (
            <Button onClick={() => setIsOpen(false)} className="web3-button">
              Done
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

