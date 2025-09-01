"use client"

import { useEffect, useState } from "react"
import { Bar, BarChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, ReferenceLine } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { mockEnergyData } from "@/lib/mock-data"
import type { DateRange } from "react-day-picker"
import { format } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface EnergyConsumptionChartProps {
  vesselId: string
  dateRange?: DateRange
}

export default function EnergyConsumptionChart({ vesselId, dateRange }: EnergyConsumptionChartProps) {
  const [data, setData] = useState<any[]>([])
  const [summary, setSummary] = useState({
    totalConsumption: 0,
    totalSolarGeneration: 0,
    solarCoverage: 0,
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // This would be replaced with actual calculation based on vessel and solar data
    const calculateEnergyData = async () => {
      setIsLoading(true)
      try {
        // Simulate calculation delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        // In a real implementation, we would fetch data from the API with date parameters
        // const response = await fetch(`/api/energy/${vesselId}?from=${dateRange?.from?.toISOString()}&to=${dateRange?.to?.toISOString()}`)
        // const data = await response.json()

        // For now, use mock data and generate historical data if dateRange is provided
        let vesselEnergyData = mockEnergyData[vesselId] || []

        // If we have historical data, we would filter it based on dateRange
        if (dateRange?.from && dateRange?.to) {
          // In the mock data, we'll just duplicate the daily data for each day in the range
          const days = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))

          const historicalData = []
          let totalConsumption = 0
          let totalSolarGeneration = 0

          for (let i = 0; i < days; i++) {
            const date = new Date(dateRange.from)
            date.setDate(date.getDate() + i)
            const dateStr = format(date, "yyyy-MM-dd")

            vesselEnergyData.forEach((item) => {
              const consumption = Math.max(0, item.consumption * (0.8 + Math.random() * 0.4))
              const solarGeneration = Math.max(0, item.solarGeneration * (0.8 + Math.random() * 0.4))

              totalConsumption += consumption
              totalSolarGeneration += solarGeneration

              historicalData.push({
                ...item,
                date: dateStr,
                time: `${dateStr} ${item.time}`,
                // Add some random variation for each day
                consumption,
                solarGeneration,
              })
            })
          }

          vesselEnergyData = historicalData

          // Calculate summary statistics
          setSummary({
            totalConsumption: Math.round(totalConsumption),
            totalSolarGeneration: Math.round(totalSolarGeneration),
            solarCoverage: Math.round((totalSolarGeneration / totalConsumption) * 100),
          })
        } else {
          // Calculate daily summary
          const dailyConsumption = vesselEnergyData.reduce((sum, item) => sum + item.consumption, 0)
          const dailySolarGeneration = vesselEnergyData.reduce((sum, item) => sum + item.solarGeneration, 0)

          setSummary({
            totalConsumption: Math.round(dailyConsumption),
            totalSolarGeneration: Math.round(dailySolarGeneration),
            solarCoverage: Math.round((dailySolarGeneration / dailyConsumption) * 100),
          })
        }

        setData(vesselEnergyData)
      } catch (error) {
        console.error("Error calculating energy data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    calculateEnergyData()
  }, [vesselId, dateRange])

  return (
    <div className="w-full h-full space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Consumption</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalConsumption} kWh</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Solar Generation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalSolarGeneration} kWh</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Solar Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.solarCoverage}%</div>
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-[300px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <ChartContainer
          config={{
            consumption: {
              label: "Energy Consumption",
              color: "hsl(var(--chart-1))",
            },
            solarGeneration: {
              label: "Potential Solar Generation",
              color: "hsl(var(--chart-2))",
            },
          }}
          className="h-[300px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="time"
                tickFormatter={(value) => {
                  // If it's a full datetime string, format it appropriately
                  if (value.includes("-")) {
                    return format(new Date(value), "MM/dd HH:mm")
                  }
                  // Otherwise just return the time
                  return value
                }}
              />
              <YAxis label={{ value: "kWh", angle: -90, position: "insideLeft" }} />
              <ChartTooltip
                content={(props) => (
                  <ChartTooltipContent
                    {...props}
                    labelFormatter={(value) => {
                      // Format the tooltip label based on whether it's a full datetime
                      if (typeof value === "string" && value.includes("-")) {
                        return format(new Date(value), "MMM dd, yyyy HH:mm")
                      }
                      return value
                    }}
                  />
                )}
              />
              <Legend />
              <Bar dataKey="consumption" fill="var(--color-consumption)" name="Consumption" />
              <Bar dataKey="solarGeneration" fill="var(--color-solarGeneration)" name="Solar Generation" />
              <ReferenceLine y={0} stroke="#000" />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </div>
  )
}

