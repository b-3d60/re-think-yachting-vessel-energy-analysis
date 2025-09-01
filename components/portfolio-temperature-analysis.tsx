"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from "recharts"
import { ChartContainer } from "@/components/ui/chart"
import { mockTemperatureData } from "@/lib/mock-data"
import type { Vessel, TemperatureData } from "@/lib/types"
import type { DateRange } from "react-day-picker"
import { parseISO, isWithinInterval } from "date-fns"
import { Thermometer, AlertTriangle } from "lucide-react"

interface PortfolioTemperatureAnalysisProps {
  vessels: Vessel[]
  dateRange?: DateRange
}

export default function PortfolioTemperatureAnalysis({ vessels = [], dateRange }: PortfolioTemperatureAnalysisProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [temperatureThreshold, setTemperatureThreshold] = useState(30) // Default threshold: 30°C
  const [vesselTemperatureData, setVesselTemperatureData] = useState<Record<string, TemperatureData[]>>({})

  useEffect(() => {
    const fetchTemperatureData = async () => {
      if (!vessels || !vessels.length) return

      setIsLoading(true)
      try {
        const tempData: Record<string, TemperatureData[]> = {}

        // In a real implementation, we would fetch from the API for each vessel
        // For now, use mock data and filter by date range
        for (const vessel of vessels) {
          if (!vessel || !vessel.id) continue

          let vesselTempData = mockTemperatureData[vessel.id] || []

          if (dateRange?.from && dateRange?.to) {
            vesselTempData = vesselTempData.filter((item) => {
              if (!item || !item.date) return false
              try {
                const itemDate = parseISO(item.date)
                return isWithinInterval(itemDate, {
                  start: dateRange.from!,
                  end: dateRange.to!,
                })
              } catch (error) {
                console.error("Error parsing date:", error)
                return false
              }
            })
          }

          tempData[vessel.id] = vesselTempData
        }

        setVesselTemperatureData(tempData)
      } catch (error) {
        console.error("Error fetching temperature data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchTemperatureData()
  }, [vessels, dateRange])

  // Calculate statistics for each vessel and the portfolio
  const stats = useMemo(() => {
    if (!vessels || !vessels.length) {
      return {
        vesselStats: [],
        portfolioStats: {
          totalDays: 0,
          daysAboveThreshold: 0,
          percentage: 0,
          maxTemperature: 0,
          avgTemperature: 0,
        },
      }
    }

    const vesselStats = vessels.map((vessel) => {
      if (!vessel || !vessel.id) {
        return {
          id: "unknown",
          name: "Unknown Vessel",
          daysAboveThreshold: 0,
          percentage: 0,
          maxTemperature: 0,
          avgTemperature: 0,
          totalDays: 0,
        }
      }

      const data = vesselTemperatureData[vessel.id] || []
      if (!data.length) {
        return {
          id: vessel.id,
          name: vessel.name || "Unnamed Vessel",
          daysAboveThreshold: 0,
          percentage: 0,
          maxTemperature: 0,
          avgTemperature: 0,
          totalDays: 0,
        }
      }

      const daysAboveThreshold = data.filter(
        (day) => day && typeof day.deckTemperature === "number" && day.deckTemperature > temperatureThreshold,
      ).length

      const percentage = data.length > 0 ? Math.round((daysAboveThreshold / data.length) * 100) : 0

      const validTemps = data
        .filter((day) => day && typeof day.deckTemperature === "number")
        .map((day) => day.deckTemperature)

      const maxTemperature = validTemps.length > 0 ? Math.max(...validTemps) : 0

      const tempSum = validTemps.reduce((sum, temp) => sum + temp, 0)
      const avgTemperature = validTemps.length > 0 ? Math.round((tempSum / validTemps.length) * 10) / 10 : 0

      return {
        id: vessel.id,
        name: vessel.name || "Unnamed Vessel",
        daysAboveThreshold,
        percentage,
        maxTemperature,
        avgTemperature,
        totalDays: data.length,
      }
    })

    // Calculate portfolio totals
    const totalDays = vesselStats.reduce((sum, v) => sum + (v?.totalDays || 0), 0)
    const totalDaysAboveThreshold = vesselStats.reduce((sum, v) => sum + (v?.daysAboveThreshold || 0), 0)
    const portfolioPercentage = totalDays > 0 ? Math.round((totalDaysAboveThreshold / totalDays) * 100) : 0

    // Safely calculate max temperature
    const maxTemps = vesselStats.filter((v) => v && typeof v.maxTemperature === "number").map((v) => v.maxTemperature)

    const portfolioMaxTemperature = maxTemps.length > 0 ? Math.max(...maxTemps) : 0

    // Calculate weighted average temperature
    const weightedTempSum = vesselStats.reduce((sum, v) => {
      if (!v || typeof v.avgTemperature !== "number" || typeof v.totalDays !== "number") return sum
      return sum + v.avgTemperature * v.totalDays
    }, 0)

    const portfolioAvgTemperature = totalDays > 0 ? Math.round((weightedTempSum / totalDays) * 10) / 10 : 0

    return {
      vesselStats,
      portfolioStats: {
        totalDays,
        daysAboveThreshold: totalDaysAboveThreshold,
        percentage: portfolioPercentage,
        maxTemperature: portfolioMaxTemperature,
        avgTemperature: portfolioAvgTemperature,
      },
    }
  }, [vessels, vesselTemperatureData, temperatureThreshold])

  // Format data for chart
  const chartData = useMemo(() => {
    if (!stats || !stats.vesselStats || !stats.vesselStats.length) return []

    return stats.vesselStats
      .filter((vessel) => vessel && vessel.id && vessel.name) // Filter out any invalid vessels
      .map((vessel) => ({
        name: vessel.name,
        daysAboveThreshold: vessel.daysAboveThreshold,
        percentage: vessel.percentage,
        totalDays: vessel.totalDays,
      }))
  }, [stats])

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Temperature Threshold: {temperatureThreshold}°C</label>
          <span className="text-sm text-muted-foreground">
            {stats?.portfolioStats?.daysAboveThreshold || 0} days above threshold (
            {stats?.portfolioStats?.percentage || 0}%)
          </span>
        </div>
        <Slider
          value={[temperatureThreshold]}
          min={0}
          max={50}
          step={1}
          onValueChange={(value) => setTemperatureThreshold(value[0])}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Days Above Threshold</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2 text-amber-500" />
            <div className="text-2xl font-bold">
              {stats?.portfolioStats?.daysAboveThreshold || 0} days ({stats?.portfolioStats?.percentage || 0}%)
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Maximum Temperature</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center">
            <Thermometer className="h-5 w-5 mr-2 text-red-500" />
            <div className="text-2xl font-bold">{stats?.portfolioStats?.maxTemperature || 0}°C</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Temperature</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center">
            <Thermometer className="h-5 w-5 mr-2 text-blue-500" />
            <div className="text-2xl font-bold">{stats?.portfolioStats?.avgTemperature || 0}°C</div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-[300px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Vessel Temperature Analysis</CardTitle>
            <CardDescription>Days above threshold by vessel</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ChartContainer className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      interval={0}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis label={{ value: "Days Above Threshold", angle: -90, position: "insideLeft" }} />
                    <Tooltip
                      formatter={(value, name, props) => {
                        if (name === "daysAboveThreshold" && props && props.payload) {
                          return [`${value} days (${props.payload.percentage || 0}%)`, "Days Above Threshold"]
                        }
                        return [value, name]
                      }}
                    />
                    <Legend />
                    <Bar dataKey="daysAboveThreshold" name="Days Above Threshold" fill="#f59e0b">
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.percentage > 50 ? "#ef4444" : entry.percentage > 25 ? "#f59e0b" : "#3b82f6"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                No temperature data available for the selected vessels
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Vessel Temperature Details</CardTitle>
          <CardDescription>Temperature statistics by vessel</CardDescription>
        </CardHeader>
        <CardContent>
          {stats?.vesselStats?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4">Vessel</th>
                    <th className="text-right py-2 px-4">Days Above Threshold</th>
                    <th className="text-right py-2 px-4">Percentage</th>
                    <th className="text-right py-2 px-4">Max Temp (°C)</th>
                    <th className="text-right py-2 px-4">Avg Temp (°C)</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.vesselStats.map((vessel) =>
                    vessel && vessel.id ? (
                      <tr key={vessel.id} className="border-b">
                        <td className="py-2 px-4">{vessel.name}</td>
                        <td className="text-right py-2 px-4">{vessel.daysAboveThreshold}</td>
                        <td className="text-right py-2 px-4">{vessel.percentage}%</td>
                        <td className="text-right py-2 px-4">{vessel.maxTemperature}</td>
                        <td className="text-right py-2 px-4">{vessel.avgTemperature}</td>
                      </tr>
                    ) : null,
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex justify-center items-center h-[100px] text-muted-foreground">
              No temperature data available for the selected vessels
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

