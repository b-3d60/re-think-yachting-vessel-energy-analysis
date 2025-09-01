"use client"

import { useEffect, useRef } from "react"
import type { Vessel } from "@/lib/types"

interface VesselMapProps {
  vessels: Vessel[]
  selectedVesselId: string | null
  selectedVesselIds: string[]
  onSelectVessel: (id: string) => void
}

export default function VesselMap({ vessels, selectedVesselId, selectedVesselIds, onSelectVessel }: VesselMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

  useEffect(() => {
    // This would be replaced with actual map implementation (Leaflet, Google Maps, etc.)
    if (!mapRef.current) return

    const initMap = () => {
      // Mock map initialization
      console.log("Map initialized")
      mapRef.current!.innerHTML = `
        <div class="relative w-full h-[400px] bg-blue-100 dark:bg-blue-900 overflow-hidden rounded-b-lg">
          <div class="absolute inset-0 flex items-center justify-center text-blue-500 dark:text-blue-300 text-lg font-medium">
            Map will be rendered here with actual implementation
          </div>
          ${vessels
            .map(
              (vessel) => `
            <div 
              class="absolute w-4 h-4 rounded-full bg-red-500 cursor-pointer transform -translate-x-2 -translate-y-2 hover:scale-150 transition-transform 
                ${vessel.id === selectedVesselId ? "ring-2 ring-white scale-150" : ""}
                ${selectedVesselIds.includes(vessel.id) ? "bg-green-500" : "bg-red-500"}"
              style="left: ${((vessel.position.lng + 180) / 360) * 100}%; top: ${((90 - vessel.position.lat) / 180) * 100}%"
              data-vessel-id="${vessel.id}"
            ></div>
          `,
            )
            .join("")}
        </div>
      `

      // Add click handlers to vessel markers
      const markerElements = mapRef.current!.querySelectorAll("[data-vessel-id]")
      markerElements.forEach((marker) => {
        marker.addEventListener("click", () => {
          const vesselId = marker.getAttribute("data-vessel-id")
          if (vesselId) onSelectVessel(vesselId)
        })
      })
    }

    initMap()

    return () => {
      // Cleanup
    }
  }, [vessels, selectedVesselId, selectedVesselIds, onSelectVessel])

  return <div ref={mapRef} className="w-full h-[400px]"></div>
}

