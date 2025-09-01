"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import VesselMap from "@/components/vessel-map"
import SolarIrradianceChart from "@/components/solar-irradiance-chart"
import EnergyConsumptionChart from "@/components/energy-consumption-chart"
import VesselList from "@/components/vessel-list"
import SettingsForm from "@/components/settings-form"
import { mockVesselData, type Vessel } from "@/lib/mock-data"
import { DateRangePicker } from "@/components/date-range-picker"
import type { DateRange } from "react-day-picker"
import { subDays } from "date-fns"
import VesselHistory from "@/components/vessel-history"
import PortfolioManager from "@/components/portfolio-manager"
import { Separator } from "@/components/ui/separator"
import { BarChart3, Ship, Thermometer, Database, Zap } from "lucide-react"
import TemperatureAnalysis from "@/components/temperature-analysis"
import PortfolioTemperatureAnalysis from "@/components/portfolio-temperature-analysis"
import ShareAnalysis from "@/components/share-analysis"
import SavedAnalyses from "@/components/saved-analyses"
import type { AnalysisState } from "@/lib/types"

export default function Dashboard() {
  const [selectedVesselId, setSelectedVesselId] = useState<string | null>(null)
  const [selectedVesselIds, setSelectedVesselIds] = useState<string[]>([])
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: subDays(new Date(), 30),
    to: new Date(),
  })
  const [activeTab, setActiveTab] = useState<"individual" | "portfolio">("individual")

  const selectedVessel = selectedVesselId ? mockVesselData.find((v) => v.id === selectedVesselId) : null
  const selectedVessels = mockVesselData.filter((v) => selectedVesselIds.includes(v.id))

  const handleLoadPortfolio = (vesselIds: string[]) => {
    setSelectedVesselIds(vesselIds)
    setActiveTab("portfolio")
  }

  const handleLoadSavedAnalysis = (analysis: AnalysisState) => {
    setSelectedVesselIds(analysis.vesselIds)
    setDateRange({
      from: new Date(analysis.dateRange.from),
      to: new Date(analysis.dateRange.to),
    })
    setActiveTab(analysis.analysisType)
    if (analysis.analysisType === "individual" && analysis.vesselIds.length > 0) {
      setSelectedVesselId(analysis.vesselIds[0])
    }
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-display font-bold web3-gradient-text mb-2">
          <Zap className="inline-block mr-2 h-8 w-8" />
          Vessel Energy Analysis
        </h1>
        <p className="text-muted-foreground">Blockchain-powered vessel analytics platform</p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <DateRangePicker dateRange={dateRange} onDateRangeChange={setDateRange} />

        <div className="flex space-x-3">
          <SavedAnalyses onLoadAnalysis={handleLoadSavedAnalysis} />
          <ShareAnalysis
            vesselIds={selectedVesselIds}
            dateRange={dateRange}
            analysisType={activeTab}
            temperatureThreshold={30}
          />
          <PortfolioManager
            vessels={mockVesselData}
            selectedVesselIds={selectedVesselIds}
            onLoadPortfolio={handleLoadPortfolio}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-2 web3-card gradient-border">
          <CardHeader>
            <CardTitle className="font-display flex items-center">
              <Database className="mr-2 h-5 w-5 text-primary" />
              Vessel Tracking
            </CardTitle>
            <CardDescription>Current positions of monitored vessels</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <VesselMap
              vessels={mockVesselData}
              selectedVesselId={selectedVesselId}
              selectedVesselIds={selectedVesselIds}
              onSelectVessel={setSelectedVesselId}
            />
          </CardContent>
        </Card>

        <Card className="web3-card">
          <CardHeader>
            <CardTitle className="font-display flex items-center">
              <Ship className="mr-2 h-5 w-5 text-primary" />
              Vessel Selection
            </CardTitle>
            <CardDescription>Select vessels to analyze</CardDescription>
          </CardHeader>
          <CardContent>
            <VesselList
              vessels={mockVesselData}
              selectedVesselId={selectedVesselId}
              onSelectVessel={setSelectedVesselId}
              selectedVesselIds={selectedVesselIds}
              onMultiSelectChange={setSelectedVesselIds}
            />
          </CardContent>
        </Card>
      </div>

      <div className="mb-8">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "individual" | "portfolio")}>
          <div className="flex items-center justify-between mb-4">
            <TabsList className="bg-background/50 backdrop-blur-sm border border-border/50">
              <TabsTrigger
                value="individual"
                disabled={!selectedVessel}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground/70"
              >
                <Ship className="mr-2 h-4 w-4" />
                Individual Analysis
              </TabsTrigger>
              <TabsTrigger
                value="portfolio"
                disabled={selectedVesselIds.length === 0}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground/70"
              >
                <BarChart3 className="mr-2 h-4 w-4" />
                Portfolio Analysis
              </TabsTrigger>
            </TabsList>

            {activeTab === "portfolio" && (
              <div className="text-sm text-muted-foreground font-mono">
                <span className="text-primary">{selectedVesselIds.length}</span> vessels selected
              </div>
            )}
          </div>

          <TabsContent value="individual">
            {selectedVessel ? (
              <div className="space-y-6">
                <Card className="web3-card">
                  <CardHeader>
                    <CardTitle className="font-display">
                      <span className="web3-gradient-text">{selectedVessel.name}</span> Analysis
                    </CardTitle>
                    <CardDescription className="font-mono">
                      IMO: <span className="text-primary">{selectedVessel.imo}</span> | Position:
                      <span className="text-primary">
                        {" "}
                        {selectedVessel.position.lat.toFixed(4)}°, {selectedVessel.position.lng.toFixed(4)}°
                      </span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="solar">
                      <TabsList className="bg-background/50 backdrop-blur-sm border border-border/50 mb-4">
                        <TabsTrigger
                          value="solar"
                          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground/70"
                        >
                          Solar Irradiance
                        </TabsTrigger>
                        <TabsTrigger
                          value="energy"
                          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground/70"
                        >
                          Energy Consumption
                        </TabsTrigger>
                        <TabsTrigger
                          value="temperature"
                          className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground/70"
                        >
                          <Thermometer className="mr-2 h-4 w-4" />
                          Deck Temperature
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="solar" className="w-full">
                        <SolarIrradianceChart vesselId={selectedVessel.id} dateRange={dateRange} />
                      </TabsContent>
                      <TabsContent value="energy" className="w-full">
                        <EnergyConsumptionChart vesselId={selectedVessel.id} dateRange={dateRange} />
                      </TabsContent>
                      <TabsContent value="temperature" className="w-full">
                        <TemperatureAnalysis vesselId={selectedVessel.id} dateRange={dateRange} />
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>

                <VesselHistory vesselId={selectedVessel.id} />
              </div>
            ) : (
              <Card className="web3-card">
                <CardContent className="flex flex-col items-center justify-center p-8">
                  <Ship className="h-16 w-16 text-muted-foreground mb-4 animate-float" />
                  <h3 className="text-xl font-display mb-2">No Vessel Selected</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Select a vessel from the list to view detailed analysis
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="portfolio">
            {selectedVesselIds.length > 0 ? (
              <div className="space-y-6">
                <Tabs defaultValue="energy">
                  <TabsList className="glassmorphism mb-4">
                    <TabsTrigger value="energy" className="data-[state=active]:bg-primary/20">
                      Energy Analysis
                    </TabsTrigger>
                    <TabsTrigger value="temperature" className="data-[state=active]:bg-primary/20">
                      <Thermometer className="mr-2 h-4 w-4" />
                      Temperature Analysis
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="energy">
                    <PortfolioAnalysis vessels={selectedVessels} dateRange={dateRange} />
                  </TabsContent>
                  <TabsContent value="temperature">
                    <PortfolioTemperatureAnalysis vessels={selectedVessels} dateRange={dateRange} />
                  </TabsContent>
                </Tabs>
              </div>
            ) : (
              <Card className="web3-card">
                <CardContent className="flex flex-col items-center justify-center p-8">
                  <BarChart3 className="h-16 w-16 text-muted-foreground mb-4 animate-float" />
                  <h3 className="text-xl font-display mb-2">No Vessels Selected</h3>
                  <p className="text-muted-foreground text-center mb-4">
                    Select vessels from the list to view portfolio analysis
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Card className="web3-card">
        <CardHeader>
          <CardTitle className="font-display flex items-center">
            <Zap className="mr-2 h-5 w-5 text-primary" />
            Settings
          </CardTitle>
          <CardDescription>Configure API keys and analysis parameters</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm />
        </CardContent>
      </Card>
    </div>
  )
}

interface PortfolioAnalysisProps {
  vessels: Vessel[]
  dateRange?: DateRange
}

function PortfolioAnalysis({ vessels, dateRange }: PortfolioAnalysisProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [portfolioData, setPortfolioData] = useState({
    totalConsumption: 0,
    totalSolarGeneration: 0,
    solarCoverage: 0,
    vesselStats: [] as Array<{
      id: string
      name: string
      consumption: number
      solarGeneration: number
      coverage: number
    }>,
  })

  // Calculate portfolio statistics
  useEffect(() => {
    const calculatePortfolioStats = async () => {
      setIsLoading(true)
      try {
        // Simulate calculation delay
        await new Promise((resolve) => setTimeout(resolve, 800))

        // In a real implementation, we would fetch data for each vessel and aggregate
        const vesselStats = vessels.map((vessel) => {
          const vesselIndex = Number.parseInt(vessel.id.split("-")[1])
          const baseConsumption = 1000 * (vesselIndex + 1)
          const baseSolarGeneration = baseConsumption * (0.2 + Math.random() * 0.3)

          return {
            id: vessel.id,
            name: vessel.name,
            consumption: Math.round(baseConsumption),
            solarGeneration: Math.round(baseSolarGeneration),
            coverage: Math.round((baseSolarGeneration / baseConsumption) * 100),
          }
        })

        const totalConsumption = vesselStats.reduce((sum, v) => sum + v.consumption, 0)
        const totalSolarGeneration = vesselStats.reduce((sum, v) => sum + v.solarGeneration, 0)

        setPortfolioData({
          totalConsumption,
          totalSolarGeneration,
          solarCoverage: Math.round((totalSolarGeneration / totalConsumption) * 100),
          vesselStats,
        })
      } catch (error) {
        console.error("Error calculating portfolio stats:", error)
      } finally {
        setIsLoading(false)
      }
    }

    calculatePortfolioStats()
  }, [vessels])

  return (
    <Card className="web3-card">
      <CardHeader>
        <CardTitle className="font-display flex items-center">
          <BarChart3 className="mr-2 h-5 w-5 text-primary" />
          Portfolio Energy Analysis
        </CardTitle>
        <CardDescription>Aggregated analysis of {vessels.length} selected vessels</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-[300px]">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="glassmorphism">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium font-mono">Total Consumption</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display text-primary">
                    {portfolioData.totalConsumption} <span className="text-sm">kWh</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="glassmorphism">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium font-mono">Solar Generation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display text-primary">
                    {portfolioData.totalSolarGeneration} <span className="text-sm">kWh</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="glassmorphism">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium font-mono">Solar Coverage</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-display text-primary">
                    {portfolioData.solarCoverage}
                    <span className="text-sm">%</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="bg-border/50" />

            <div>
              <h3 className="text-lg font-display mb-4 web3-gradient-text">Vessel Breakdown</h3>
              <div className="overflow-x-auto glassmorphism rounded-lg p-1">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-2 px-4 font-mono">Vessel</th>
                      <th className="text-right py-2 px-4 font-mono">Consumption (kWh)</th>
                      <th className="text-right py-2 px-4 font-mono">Solar Generation (kWh)</th>
                      <th className="text-right py-2 px-4 font-mono">Coverage (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolioData.vesselStats.map((vessel) => (
                      <tr key={vessel.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-2 px-4">{vessel.name}</td>
                        <td className="text-right py-2 px-4 font-mono">{vessel.consumption}</td>
                        <td className="text-right py-2 px-4 font-mono text-primary">{vessel.solarGeneration}</td>
                        <td className="text-right py-2 px-4 font-mono">{vessel.coverage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

