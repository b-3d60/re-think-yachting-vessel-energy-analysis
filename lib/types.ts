export interface Position {
  lat: number
  lng: number
}

export interface Vessel {
  id: string
  name: string
  imo: string
  mmsi?: string
  type: string
  position: Position
  speed: number
  course: number
  lastUpdate: string
}

export interface SolarData {
  time: string
  ghi: number // Global Horizontal Irradiance (W/m²)
  dni: number // Direct Normal Irradiance (W/m²)
  dhi: number // Diffuse Horizontal Irradiance (W/m²)
}

export interface EnergyData {
  time: string
  consumption: number // Energy consumption (kWh)
  solarGeneration: number // Potential solar generation (kWh)
}

export interface TemperatureData {
  date: string // ISO date string
  deckTemperature: number // Temperature in Celsius
  airTemperature: number // Ambient air temperature in Celsius
}

export interface AnalysisState {
  id: string
  name: string
  createdAt: string
  vesselIds: string[]
  dateRange: {
    from: string
    to: string
  }
  analysisType: "individual" | "portfolio"
  temperatureThreshold?: number
}

