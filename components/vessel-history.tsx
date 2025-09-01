"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format, subDays } from "date-fns"

interface VesselHistoryProps {
  vesselId: string
}

interface VoyageRecord {
  id: string
  date: Date
  departure: string
  arrival: string
  distance: number
  duration: number
  avgSpeed: number
  energyConsumption: number
}

export default function VesselHistory({ vesselId }: VesselHistoryProps) {
  const [voyages, setVoyages] = useState<VoyageRecord[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const fetchVoyageHistory = async () => {
      setIsLoading(true)
      try {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 500))

        // In a real implementation, we would fetch voyage history from MarineTraffic
        // For now, generate mock voyage data
        const mockVoyages: VoyageRecord[] = []
        const today = new Date()

        for (let i = 0; i < 5; i++) {
          const voyageDate = subDays(today, i * 7)
          const vesselIndex = Number.parseInt(vesselId.split("-")[1])

          mockVoyages.push({
            id: `voyage-${vesselId}-${i}`,
            date: voyageDate,
            departure: ["Rotterdam", "Singapore", "Shanghai", "Los Angeles", "New York"][i % 5],
            arrival: ["Hamburg", "Hong Kong", "Tokyo", "Vancouver", "Miami"][(i + 2) % 5],
            distance: Math.round(500 + Math.random() * 1500),
            duration: Math.round(24 + Math.random() * 72),
            avgSpeed: Math.round(10 + Math.random() * 10),
            energyConsumption: Math.round(1000 * (vesselIndex + 1) * (0.8 + Math.random() * 0.4)),
          })
        }

        setVoyages(mockVoyages)
      } catch (error) {
        console.error("Error fetching voyage history:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchVoyageHistory()
  }, [vesselId])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Voyage History</CardTitle>
        <CardDescription>Past voyages and energy consumption</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-[200px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Route</TableHead>
                <TableHead className="text-right">Distance (nm)</TableHead>
                <TableHead className="text-right">Duration (h)</TableHead>
                <TableHead className="text-right">Energy (kWh)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {voyages.map((voyage) => (
                <TableRow key={voyage.id}>
                  <TableCell>{format(voyage.date, "MMM dd, yyyy")}</TableCell>
                  <TableCell>
                    {voyage.departure} → {voyage.arrival}
                  </TableCell>
                  <TableCell className="text-right">{voyage.distance}</TableCell>
                  <TableCell className="text-right">{voyage.duration}</TableCell>
                  <TableCell className="text-right">{voyage.energyConsumption}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

