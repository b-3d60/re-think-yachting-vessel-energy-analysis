"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Loader2, Database, Ship, BarChart3 } from "lucide-react"
import { getAnalysisState } from "@/lib/analysis-token"
import { mockVesselData } from "@/lib/mock-data"
import type { AnalysisState, Vessel } from "@/lib/types"
import PortfolioTemperatureAnalysis from "@/components/portfolio-temperature-analysis"
import TemperatureAnalysis from "@/components/temperature-analysis"

export default function AnalysisPage() {
  const params = useParams()
  const router = useRouter()
  const [analysis, setAnalysis] = useState<AnalysisState | null>(null)
  const [vessels, setVessels] = useState<Vessel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = params.token as string
    if (!token) {
      setError("Invalid analysis token")
      setIsLoading(false)
      return
    }

    // First try to get from client-side
    const clientAnalysis = getAnalysisState(token)
    if (clientAnalysis) {
      setAnalysis(clientAnalysis)

      // Get vessels
      const selectedVessels = mockVesselData.filter((v) => clientAnalysis.vesselIds.includes(v.id))
      setVessels(selectedVessels)
      setIsLoading(false)
      return
    }

    // If not found, try to fetch from API
    fetch(`/api/analysis/${token}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Analysis not found")
        }
        return res.json()
      })
      .then((data) => {
        setAnalysis(data)

        // Get vessels
        const selectedVessels = mockVesselData.filter((v) => data.vesselIds.includes(v.id))
        setVessels(selectedVessels)
      })
      .catch((err) => {
        console.error("Error fetching analysis:", err)
        setError("Analysis not found or has expired")
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [params.token])

  if (isLoading) {
    return (
      <div className="container mx-auto py-12 flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="h-16 w-16 animate-spin text-primary mb-6" />
        <h2 className="text-2xl font-display mb-2">Loading analysis</h2>
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    )
  }

  if (error || !analysis) {
    return (
      <div className="container mx-auto py-12">
        <Card className="mx-auto max-w-md web3-card">
          <CardHeader>
            <CardTitle className="font-display text-destructive">Error</CardTitle>
            <CardDescription>There was a problem loading the analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="glassmorphism p-4 rounded-md text-muted-foreground">{error || "Analysis not found"}</p>
            <Button onClick={() => router.push("/")} className="web3-button">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const dateRange = {
    from: new Date(analysis.dateRange.from),
    to: new Date(analysis.dateRange.to),
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center mb-8">
        <Button variant="ghost" onClick={() => router.push("/")} className="mr-4 hover:bg-primary/20">
          <ArrowLeft className="mr-2 h-4 w-4 text-primary" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-display web3-gradient-text">{analysis.name}</h1>
          <p className="text-muted-foreground font-mono">
            <Database className="inline-block mr-1 h-4 w-4 text-primary" />
            Shared analysis • <span className="text-primary">{vessels.length}</span> vessels •
            <span className="text-primary"> {dateRange.from.toLocaleDateString()}</span> to
            <span className="text-primary"> {dateRange.to.toLocaleDateString()}</span>
          </p>
        </div>
      </div>

      <Card className="web3-card gradient-border">
        <CardHeader>
          <CardTitle className="font-display flex items-center">
            {analysis.analysisType === "individual" ? (
              <Ship className="mr-2 h-5 w-5 text-primary" />
            ) : (
              <BarChart3 className="mr-2 h-5 w-5 text-primary" />
            )}
            {analysis.analysisType === "individual"
              ? "Individual Vessel Temperature Analysis"
              : "Portfolio Temperature Analysis"}
          </CardTitle>
          <CardDescription>
            {analysis.analysisType === "individual"
              ? `Analysis for ${vessels[0]?.name || "Unknown Vessel"}`
              : `Analysis for ${vessels.length} vessels`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analysis.analysisType === "individual" && vessels.length > 0 ? (
            <TemperatureAnalysis vesselId={vessels[0].id} dateRange={dateRange} />
          ) : (
            <PortfolioTemperatureAnalysis vessels={vessels} dateRange={dateRange} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}

