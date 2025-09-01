"use client"

import { useEffect, useState } from "react"
import { Line, LineChart, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { mockSolarData } from "@/lib/mock-data"
import type { DateRange } from "react-day-picker"
import { format } from "date-fns"

interface SolarIrradianceChartProps {
  vesselId: string
  dateRange?: DateRange
}

export default function SolarIrradianceChart({ vesselId, dateRange }: SolarIrradianceChartProps) {
  const [data, setData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // This would be replaced with actual API call
    const fetchSolarData = async () => {
      setIsLoading(true)
      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        // In a real implementation, we would fetch data from the API with date parameters
        // const response = await fetch(`/api/solar/${vesselId}?from=${dateRange?.from?.toISOString()}&to=${dateRange?.to?.toISOString()}`)
        // const data = await response.json()

        // For now, use mock data and filter by date if dateRange is provided
        let vesselSolarData = mockSolarData[vesselId] || []

        // If we have historical data, we would filter it based on dateRange
        if (dateRange?.from && dateRange?.to) {
          // In the mock data, we'll just duplicate the daily data for each day in the range
          const days = Math.ceil((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24))

          const historicalData = []
          for (let i = 0; i < days; i++) {
            const date = new Date(dateRange.from)
            date.setDate(date.getDate() + i)
            const dateStr = format(date, "yyyy-MM-dd")

            vesselSolarData.forEach((item) => {
              historicalData.push({
                ...item,
                date: dateStr,
                time: `${dateStr} ${item.time}`,
                // Add some random variation for each day
                ghi: Math.max(0, item.ghi * (0.8 + Math.random() * 0.4)),
                dni: Math.max(0, item.dni * (0.8 + Math.random() * 0.4)),
                dhi: Math.max(0, item.dhi * (0.8 + Math.random() * 0.4)),
              })
            })
          }

          vesselSolarData = historicalData
        }

        setData(vesselSolarData)
      } catch (error) {
        console.error("Error fetching solar data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchSolarData()
  }, [vesselId, dateRange])

  return (
    <div className="w-full h-full">
      {isLoading ? (
        <div className="flex justify-center items-center h-[300px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <ChartContainer
          config={{
            ghi: {
              label: "Global Horizontal Irradiance",
              color: "hsl(var(--chart-1))",
            },
            dni: {
              label: "Direct Normal Irradiance",
              color: "hsl(var(--chart-2))",
            },
            dhi: {
              label: "Diffuse Horizontal Irradiance",
              color: "hsl(var(--chart-3))",
            },
          }}
          className="h-[300px] w-full"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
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
              <YAxis label={{ value: "W/m²", angle: -90, position: "insideLeft" }} />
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
              <Line type="monotone" dataKey="ghi" stroke="var(--color-ghi)" name="GHI" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="dni" stroke="var(--color-dni)" name="DNI" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="dhi" stroke="var(--color-dhi)" name="DHI" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      )}
    </div>
  )
}

