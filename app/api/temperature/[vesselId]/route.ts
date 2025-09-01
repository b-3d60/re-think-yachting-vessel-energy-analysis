import { NextResponse } from "next/server"
import { mockTemperatureData, mockVesselData } from "@/lib/mock-data"
import { parseISO } from "date-fns"

export async function GET(request: Request, { params }: { params: { vesselId: string } }) {
  const { vesselId } = params
  if (!vesselId) {
    return NextResponse.json({ error: "Vessel ID is required" }, { status: 400 })
  }

  try {
    const url = new URL(request.url)
    const fromDateStr = url.searchParams.get("from")
    const toDateStr = url.searchParams.get("to")

    const fromDate = fromDateStr ? new Date(fromDateStr) : null
    const toDate = toDateStr ? new Date(toDateStr) : null

    // Validate dates if provided
    if ((fromDateStr && isNaN(fromDate?.getTime() || 0)) || (toDateStr && isNaN(toDate?.getTime() || 0))) {
      return NextResponse.json({ error: "Invalid date format" }, { status: 400 })
    }

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    // Find vessel to get its details
    const vessel = mockVesselData.find((v) => v.id === vesselId)
    if (!vessel) {
      return NextResponse.json({ error: "Vessel not found" }, { status: 404 })
    }

    // Get mock temperature data for this vessel
    let temperatureData = mockTemperatureData[vesselId] || []

    // Filter by date range if provided
    if (fromDate && toDate) {
      temperatureData = temperatureData.filter((item) => {
        try {
          const itemDate = parseISO(item.date)
          return itemDate >= fromDate && itemDate <= toDate
        } catch (e) {
          // Skip invalid dates
          return false
        }
      })
    }

    return NextResponse.json(temperatureData)
  } catch (error) {
    console.error("Error fetching temperature data:", error)
    return NextResponse.json({ error: "Failed to fetch temperature data" }, { status: 500 })
  }
}

