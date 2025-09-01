"use client"

import { useState } from "react"
import type { Vessel } from "@/lib/types"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Ship } from "lucide-react"
import VesselFilters, { type VesselFilterState, type FilterOption } from "./vessel-filters"

interface VesselListProps {
  vessels: Vessel[]
  selectedVesselId: string | null
  onSelectVessel: (id: string) => void
  selectedVesselIds: string[]
  onMultiSelectChange: (ids: string[]) => void
}

export default function VesselList({
  vessels,
  selectedVesselId,
  onSelectVessel,
  selectedVesselIds,
  onMultiSelectChange,
}: VesselListProps) {
  const [filters, setFilters] = useState<VesselFilterState>({
    search: "",
    types: [],
  })

  // Extract unique vessel types for filter options
  const vesselTypes: FilterOption[] = Array.from(new Set(vessels.map((v) => v.type))).map((type) => ({
    value: type,
    label: type,
  }))

  // Apply filters to vessels
  const filteredVessels = vessels.filter((vessel) => {
    // Apply search filter
    const matchesSearch = filters.search
      ? vessel.name.toLowerCase().includes(filters.search.toLowerCase()) || vessel.imo.includes(filters.search)
      : true

    // Apply type filter
    const matchesType = filters.types.length > 0 ? filters.types.includes(vessel.type) : true

    return matchesSearch && matchesType
  })

  const handleCheckboxChange = (vesselId: string, checked: boolean) => {
    if (checked) {
      onMultiSelectChange([...selectedVesselIds, vesselId])
    } else {
      onMultiSelectChange(selectedVesselIds.filter((id) => id !== vesselId))
    }
  }

  const toggleSelectAll = () => {
    if (selectedVesselIds.length === filteredVessels.length) {
      // If all are selected, deselect all
      onMultiSelectChange([])
    } else {
      // Otherwise, select all filtered vessels
      onMultiSelectChange(filteredVessels.map((v) => v.id))
    }
  }

  return (
    <div className="space-y-4">
      <VesselFilters vesselTypes={vesselTypes} onFilterChange={setFilters} />

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="select-all"
            checked={filteredVessels.length > 0 && selectedVesselIds.length === filteredVessels.length}
            onCheckedChange={toggleSelectAll}
          />
          <label
            htmlFor="select-all"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Select All
          </label>
        </div>
        <span className="text-sm text-muted-foreground">{selectedVesselIds.length} selected</span>
      </div>

      <ScrollArea className="h-[350px]">
        <div className="space-y-2">
          {filteredVessels.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">No vessels match the current filters</div>
          ) : (
            filteredVessels.map((vessel) => (
              <div key={vessel.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`vessel-${vessel.id}`}
                  checked={selectedVesselIds.includes(vessel.id)}
                  onCheckedChange={(checked) => handleCheckboxChange(vessel.id, checked === true)}
                />
                <Button
                  variant={selectedVesselId === vessel.id ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => onSelectVessel(vessel.id)}
                >
                  <Ship className="mr-2 h-4 w-4" />
                  <div className="flex flex-col items-start">
                    <span>{vessel.name}</span>
                    <span className="text-xs text-muted-foreground">
                      IMO: {vessel.imo} | {vessel.type}
                    </span>
                  </div>
                </Button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

