import type { Vessel, SolarData, EnergyData, TemperatureData } from "./types"
import { format, subDays } from "date-fns"

// Mock vessel data
export const mockVesselData: Vessel[] = [
  {
    id: "vessel-1",
    name: "Pacific Explorer",
    imo: "9123456",
    mmsi: "123456789",
    type: "Container Ship",
    position: { lat: 34.05, lng: -118.25 },
    speed: 12.5,
    course: 135,
    lastUpdate: "2023-03-15T10:30:00Z",
  },
  {
    id: "vessel-2",
    name: "Atlantic Voyager",
    imo: "9234567",
    mmsi: "234567890",
    type: "Bulk Carrier",
    position: { lat: 40.71, lng: -74.01 },
    speed: 8.2,
    course: 270,
    lastUpdate: "2023-03-15T11:15:00Z",
  },
  {
    id: "vessel-3",
    name: "Nordic Star",
    imo: "9345678",
    mmsi: "345678901",
    type: "Tanker",
    position: { lat: 51.51, lng: -0.13 },
    speed: 5.7,
    course: 45,
    lastUpdate: "2023-03-15T09:45:00Z",
  },
  {
    id: "vessel-4",
    name: "Mediterranean Queen",
    imo: "9456789",
    mmsi: "456789012",
    type: "Cruise Ship",
    position: { lat: 41.9, lng: 12.5 },
    speed: 15.3,
    course: 180,
    lastUpdate: "2023-03-15T12:00:00Z",
  },
  {
    id: "vessel-5",
    name: "Asian Trader",
    imo: "9567890",
    mmsi: "567890123",
    type: "Container Ship",
    position: { lat: 35.68, lng: 139.76 },
    speed: 10.1,
    course: 90,
    lastUpdate: "2023-03-15T08:30:00Z",
  },
]

// Generate mock solar data for each vessel
const generateSolarData = (vesselId: string): SolarData[] => {
  if (!vesselId) return []

  const data: SolarData[] = []
  const baseDate = new Date()
  baseDate.setHours(0, 0, 0, 0)

  // Generate hourly data for 24 hours
  for (let i = 0; i < 24; i++) {
    const time = new Date(baseDate)
    time.setHours(i)

    // Create a bell curve for solar irradiance (peak at noon)
    const hourFactor = Math.max(0, 1 - Math.abs(i - 12) / 12)
    const randomFactor = 0.8 + Math.random() * 0.4

    // Different patterns for different vessels
    const vesselIdParts = vesselId.split("-")
    const vesselIndex = vesselIdParts.length > 1 ? Number.parseInt(vesselIdParts[1]) || 0 : 0
    const vesselFactor = 0.7 + vesselIndex * 0.1

    data.push({
      time: time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      ghi: Math.round(1000 * hourFactor * randomFactor * vesselFactor),
      dni: Math.round(800 * hourFactor * randomFactor * vesselFactor),
      dhi: Math.round(200 * hourFactor * randomFactor * vesselFactor),
    })
  }

  return data
}

// Generate mock energy data for each vessel
const generateEnergyData = (vesselId: string): EnergyData[] => {
  if (!vesselId) return []

  const data: EnergyData[] = []
  const baseDate = new Date()
  baseDate.setHours(0, 0, 0, 0)

  // Generate hourly data for 24 hours
  for (let i = 0; i < 24; i++) {
    const time = new Date(baseDate)
    time.setHours(i)

    // Create a bell curve for solar generation (peak at noon)
    const hourFactor = Math.max(0, 1 - Math.abs(i - 12) / 12)

    // Different patterns for different vessels
    const vesselIdParts = vesselId.split("-")
    const vesselIndex = vesselIdParts.length > 1 ? Number.parseInt(vesselIdParts[1]) || 0 : 0
    const vesselSize = 1 + vesselIndex * 0.5

    // Consumption varies by vessel size and has some hourly variation
    const baseConsumption = 100 * vesselSize
    const hourlyVariation = 0.8 + Math.random() * 0.4

    // Solar generation depends on irradiance (simulated by hourFactor)
    const solarArea = 500 // m²
    const solarEfficiency = 0.2 // 20%

    data.push({
      time: time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      consumption: Math.round(baseConsumption * hourlyVariation),
      solarGeneration: Math.round((solarArea * solarEfficiency * hourFactor * 1000) / 1000), // kWh
    })
  }

  return data
}

// Generate mock temperature data for each vessel
const generateTemperatureData = (vesselId: string): TemperatureData[] => {
  if (!vesselId) return []

  const data: TemperatureData[] = []
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Generate daily data for the past 90 days
  for (let i = 0; i < 90; i++) {
    try {
      const date = subDays(today, i)

      // Different patterns for different vessels
      const vesselIdParts = vesselId.split("-")
      const vesselIndex = vesselIdParts.length > 1 ? Number.parseInt(vesselIdParts[1]) || 0 : 0

      // Base temperature varies by vessel and has seasonal variation
      // Simulate seasonal variation with a sine wave (period of 365 days)
      const dayOfYear = date.getDate() + date.getMonth() * 30
      const seasonalFactor = Math.sin((dayOfYear / 365) * 2 * Math.PI)

      // Latitude effect: vessels closer to equator have higher temperatures
      const vessel = mockVesselData.find((v) => v.id === vesselId)
      const latitudeFactor = vessel ? Math.max(0, 1 - Math.abs(vessel.position.lat) / 90) : 0.5

      // Random daily variation
      const dailyVariation = -5 + Math.random() * 10

      // Calculate temperatures
      const baseTemp = 20 + vesselIndex * 2 // Base temperature varies by vessel
      const seasonalTemp = 10 * seasonalFactor // +/- 10 degrees seasonal variation
      const latitudeTemp = 15 * latitudeFactor // Up to 15 degrees warmer near equator

      const deckTemperature = baseTemp + seasonalTemp + latitudeTemp + dailyVariation
      // Air temperature is usually a bit cooler than deck temperature
      const airTemperature = deckTemperature - 2 - Math.random() * 3

      data.push({
        date: format(date, "yyyy-MM-dd"),
        deckTemperature: Math.round(deckTemperature * 10) / 10, // Round to 1 decimal place
        airTemperature: Math.round(airTemperature * 10) / 10,
      })
    } catch (error) {
      console.error("Error generating temperature data:", error)
      // Skip this data point if there's an error
    }
  }

  // Sort by date ascending
  return data.sort((a, b) => {
    try {
      return new Date(a.date).getTime() - new Date(b.date).getTime()
    } catch (error) {
      return 0
    }
  })
}

// Create mock solar data for all vessels
export const mockSolarData: Record<string, SolarData[]> = {}
mockVesselData.forEach((vessel) => {
  if (vessel && vessel.id) {
    mockSolarData[vessel.id] = generateSolarData(vessel.id)
  }
})

// Create mock energy data for all vessels
export const mockEnergyData: Record<string, EnergyData[]> = {}
mockVesselData.forEach((vessel) => {
  if (vessel && vessel.id) {
    mockEnergyData[vessel.id] = generateEnergyData(vessel.id)
  }
})

// Create mock temperature data for all vessels
export const mockTemperatureData: Record<string, TemperatureData[]> = {}
mockVesselData.forEach((vessel) => {
  if (vessel && vessel.id) {
    mockTemperatureData[vessel.id] = generateTemperatureData(vessel.id)
  }
})

