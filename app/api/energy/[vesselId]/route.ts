import { NextResponse } from "next/server"
import { mockEnergyData, mockVesselData } from "@/lib/mock-data"
import { format, subDays } from "date-fns"

export async function GET(request: Request, { params }: { params: { vesselId: string } }) {
  const { vesselId } = params
  const url = new URL(request.url)
  const fromDate = url.searchParams.get("from") ? new Date(url.searchParams.get("from")!) : subDays(new Date(), 7)
  const toDate = url.searchParams.get("to") ? new Date(url.searchParams.get("to")!) : new Date()

  try {
    // Simulate calculation delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Find vessel to get its details
    const vessel = mockVesselData.find((v) => v.id === vesselId)
    if (!vessel) {
      return NextResponse.json({ error: "Vessel not found" }, { status: 404 })
    }

    // For now, return mock data with historical entries
    let energyData = mockEnergyData[vesselId] || []

    // Generate historical data for the date range
    const days = Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24))

    if (days > 1) {
      const historicalData = []

      for (let i = 0; i < days; i++) {
        const date = new Date(fromDate)
        date.setDate(date.getDate() + i)
        const dateStr = format(date, "yyyy-MM-dd")

        energyData.forEach((item) => {
          historicalData.push({
            ...item,
            date: dateStr,
            time: `${dateStr} ${item.time}`,
            // Add some random variation for each day
            consumption: Math.max(0, item.consumption * (0.8 + Math.random() * 0.4)),
            solarGeneration: Math.max(0, item.solarGeneration * (0.8 + Math.random() * 0.4)),
          })
        })
      }

      energyData = historicalData
    }

    return NextResponse.json(energyData)
  } catch (error) {
    console.error("Error calculating energy data:", error)
    return NextResponse.json({ error: "Failed to calculate energy data" }, { status: 500 })
  }
}

