import { NextResponse } from "next/server"
import { mockSolarData, mockVesselData } from "@/lib/mock-data"
import { format, subDays } from "date-fns"

export async function GET(request: Request, { params }: { params: { vesselId: string } }) {
  // This would be replaced with actual API call to Solcast
  // const apiKey = process.env.SOLCAST_API_KEY
  const { vesselId } = params
  const url = new URL(request.url)
  const fromDate = url.searchParams.get("from") ? new Date(url.searchParams.get("from")!) : subDays(new Date(), 7)
  const toDate = url.searchParams.get("to") ? new Date(url.searchParams.get("to")!) : new Date()

  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Find vessel to get its position
    const vessel = mockVesselData.find((v) => v.id === vesselId)
    if (!vessel) {
      return NextResponse.json({ error: "Vessel not found" }, { status: 404 })
    }

    // Get mock solar data for this vessel
    let solarData = mockSolarData[vesselId] || []

    // In a real implementation, we would fetch historical data from Solcast
    // For now, we'll just duplicate the daily data for each day in the range
    const days = Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24))

    if (days > 1) {
      const historicalData = []

      for (let i = 0; i < days; i++) {
        const date = new Date(fromDate)
        date.setDate(date.getDate() + i)
        const dateStr = format(date, "yyyy-MM-dd")

        solarData.forEach((item) => {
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

      solarData = historicalData
    }

    return NextResponse.json(solarData)
  } catch (error) {
    console.error("Error fetching solar data:", error)
    return NextResponse.json({ error: "Failed to fetch solar data" }, { status: 500 })
  }
}

