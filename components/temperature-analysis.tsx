"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, ReferenceLine } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { mockTemperatureData } from "@/lib/mock-data"
import type { TemperatureData } from "@/lib/types"
import type { DateRange } from "react-day-picker"
import { format, parseISO, isWithinInterval } from "date-fns"
import { Thermometer, AlertTriangle } from "lucide-react"

interface TemperatureAnalysisProps {
  vesselId: string
  dateRange?: DateRange
}

export default function TemperatureAnalysis({ vesselId, dateRange }: TemperatureAnalysisProps) {
  const [data, setData] = useState<TemperatureData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [temperatureThreshold, setTemperatureThreshold] = useState(30) // Default threshold: 30°C

  useEffect(() => {
    const fetchTemperatureData = async () => {
      if (!vesselId) {
        setData([])
        return
      }

      setIsLoading(true)
      try {
        // In a real implementation, we would fetch from the API
        // const response = await fetch(
        //   `/api/temperature/${vesselId}?from=${dateRange?.from?.toISOString()}&to=${dateRange?.to?.toISOString()}`
        // )
        // const data = await response.json()

        // For now, use mock data and filter by date range
        let vesselTempData = mockTemperatureData[vesselId] || []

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

        setData(vesselTempData)
      } catch (error) {
        console.error("Error fetching temperature data:", error)
        setData([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchTemperatureData()
  }, [vesselId, dateRange])

  // Calculate statistics
  const stats = useMemo(() => {
    if (!data || !data.length) {
      return { daysAboveThreshold: 0, percentage: 0, maxTemperature: 0, avgTemperature: 0 }
    }

    const validData = data.filter((day) => day && typeof day.deckTemperature === "number")
    if (!validData.length) {
      return { daysAboveThreshold: 0, percentage: 0, maxTemperature: 0, avgTemperature: 0 }
    }

    const daysAboveThreshold = validData.filter((day) => day.deckTemperature > temperatureThreshold).length
    const percentage = Math.round((daysAboveThreshold / validData.length) * 100)
    const maxTemperature = Math.max(...validData.map((day) => day.deckTemperature))
    const avgTemperature =
      Math.round((validData.reduce((sum, day) => sum + day.deckTemperature, 0) / validData.length) * 10) / 10

    return { daysAboveThreshold, percentage, maxTemperature, avgTemperature }
  }, [data, temperatureThreshold])

  // Format data for chart
  const chartData = useMemo(() => {
    if (!data || !data.length) return []

    return data
      .filter((item) => item && item.date && typeof item.deckTemperature === "number")
      .map((item) => {
        let formattedDate
        try {
          formattedDate = format(parseISO(item.date), "MMM dd")
        } catch (error) {
          console.error("Error formatting date:", error)
          formattedDate = "Invalid Date"
        }

        return {
          ...item,
          date: formattedDate,
          aboveThreshold: item.deckTemperature > temperatureThreshold,
        }
      })
  }, [data, temperatureThreshold])

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Temperature Threshold: {temperatureThreshold}°C</label>
          <span className="text-sm text-muted-foreground">
            {stats.daysAboveThreshold} days above threshold ({stats.percentage}%)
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
              {stats.daysAboveThreshold} days ({stats.percentage}%)
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Maximum Temperature</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center">
            <Thermometer className="h-5 w-5 mr-2 text-red-500" />
            <div className="text-2xl font-bold">{stats.maxTemperature}°C</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Temperature</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center">
            <Thermometer className="h-5 w-5 mr-2 text-blue-500" />
            <div className="text-2xl font-bold">{stats.avgTemperature}°C</div>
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
            <CardTitle>Deck Temperature History</CardTitle>
            <CardDescription>Daily deck temperature with threshold indicator</CardDescription>
          </CardHeader>
          <CardContent>
            {chartData.length > 0 ? (
              <ChartContainer
                config={{
                  deckTemperature: {
                    label: "Deck Temperature",
                    color: "hsl(var(--chart-1))",
                  },
                  airTemperature: {
                    label: "Air Temperature",
                    color: "hsl(var(--chart-2))",
                  },
                }}
                className="h-[300px] w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
                    <YAxis
                      label={{ value: "Temperature (°C)", angle: -90, position: "insideLeft" }}
                      domain={[0, "auto"]}
                    />
                    <ChartTooltip
                      content={(props) => (
                        <ChartTooltipContent {...props} labelFormatter={(value) => `Date: ${value}`} />
                      )}
                    />
                    <Legend />
                    <ReferenceLine
                      y={temperatureThreshold}
                      label={{ value: `Threshold: ${temperatureThreshold}°C`, position: "right" }}
                      stroke="red"
                      strokeDasharray="3 3"
                    />
                    <Line
                      type="monotone"
                      dataKey="deckTemperature"
                      stroke="var(--color-deckTemperature)"
                      name="Deck Temperature"
                      strokeWidth={2}
                      dot={{
                        fill: (entry: any) => (entry && entry.aboveThreshold ? "red" : "var(--color-deckTemperature)"),
                        r: (entry: any) => (entry && entry.aboveThreshold ? 5 : 3),
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="airTemperature"
                      stroke="var(--color-airTemperature)"
                      name="Air Temperature"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="flex justify-center items-center h-[200px] text-muted-foreground">
                No temperature data available for the selected date range
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

