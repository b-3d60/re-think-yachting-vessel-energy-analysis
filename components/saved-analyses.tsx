"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { getAllSavedAnalyses, deleteAnalysisToken } from "@/lib/analysis-token"
import { Trash2, ExternalLink, Database, Clock } from "lucide-react"
import type { AnalysisState } from "@/lib/types"
import { format } from "date-fns"

interface SavedAnalysesProps {
  onLoadAnalysis: (analysis: AnalysisState) => void
}

export default function SavedAnalyses({ onLoadAnalysis }: SavedAnalysesProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [savedAnalyses, setSavedAnalyses] = useState<AnalysisState[]>([])

  useEffect(() => {
    if (isOpen) {
      setSavedAnalyses(getAllSavedAnalyses())
    }
  }, [isOpen])

  const handleDeleteAnalysis = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (deleteAnalysisToken(id)) {
      setSavedAnalyses(savedAnalyses.filter((analysis) => analysis.id !== id))
    }
  }

  const handleLoadAnalysis = (analysis: AnalysisState) => {
    onLoadAnalysis(analysis)
    setIsOpen(false)
  }

  const handleCopyShareLink = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    const baseUrl = window.location.origin
    const url = `${baseUrl}/analysis/${id}`

    navigator.clipboard
      .writeText(url)
      .then(() => {
        alert("Share link copied to clipboard")
      })
      .catch((err) => {
        console.error("Failed to copy link:", err)
      })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="flex items-center gap-2 glassmorphism border-primary/20 hover:border-primary/50"
        >
          <Database className="h-4 w-4 text-primary" />
          Saved Analyses
        </Button>
      </DialogTrigger>
      <DialogContent className="web3-card border-primary/20 sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="font-display web3-gradient-text">Saved Analyses</DialogTitle>
          <DialogDescription>View and load your previously saved analyses.</DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[400px] pr-4">
          {savedAnalyses.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[200px] text-center">
              <Database className="h-16 w-16 text-muted-foreground mb-4 animate-float" />
              <h3 className="text-xl font-display mb-2">No Saved Analyses</h3>
              <p className="text-muted-foreground">You haven't saved any analyses yet. Share an analysis to save it.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {savedAnalyses
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((analysis) => (
                  <div
                    key={analysis.id}
                    className="glassmorphism rounded-lg p-4 cursor-pointer hover:bg-muted/30 transition-colors border border-primary/10 hover:border-primary/30"
                    onClick={() => handleLoadAnalysis(analysis)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-display text-primary">{analysis.name}</h3>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleCopyShareLink(analysis.id, e)}
                          className="hover:bg-primary/20"
                        >
                          <ExternalLink className="h-4 w-4 text-primary" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => handleDeleteAnalysis(analysis.id, e)}
                          className="hover:bg-destructive/20"
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground font-mono">
                      <p>
                        Type:{" "}
                        <span className="text-foreground">
                          {analysis.analysisType === "individual" ? "Individual Vessel" : "Portfolio"}
                        </span>
                      </p>
                      <p>
                        Vessels: <span className="text-foreground">{analysis.vesselIds.length}</span>
                      </p>
                      <p>
                        Date Range:{" "}
                        <span className="text-foreground">
                          {format(new Date(analysis.dateRange.from), "MMM dd, yyyy")} -{" "}
                          {format(new Date(analysis.dateRange.to), "MMM dd, yyyy")}
                        </span>
                      </p>
                      <p className="text-xs mt-2 flex items-center">
                        <Clock className="h-3 w-3 mr-1 text-primary" />
                        Created: {format(new Date(analysis.createdAt), "MMM dd, yyyy HH:mm")}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

