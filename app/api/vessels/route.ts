import { NextResponse } from "next/server"
import { mockVesselData } from "@/lib/mock-data"

export async function GET() {
  // This would be replaced with actual API call to MarineTraffic
  // const apiKey = process.env.MARINETRAFFIC_API_KEY

  try {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))

    return NextResponse.json(mockVesselData)
  } catch (error) {
    console.error("Error fetching vessel data:", error)
    return NextResponse.json({ error: "Failed to fetch vessel data" }, { status: 500 })
  }
}

