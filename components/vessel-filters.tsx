"use client"

import type React from "react"

import { useState } from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export interface FilterOption {
  value: string
  label: string
}

interface VesselFiltersProps {
  vesselTypes: FilterOption[]
  onFilterChange: (filters: VesselFilterState) => void
}

export interface VesselFilterState {
  search: string
  types: string[]
}

export default function VesselFilters({ vesselTypes, onFilterChange }: VesselFiltersProps) {
  const [open, setOpen] = useState(false)
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  const handleTypeSelect = (value: string) => {
    const updated = selectedTypes.includes(value)
      ? selectedTypes.filter((item) => item !== value)
      : [...selectedTypes, value]

    setSelectedTypes(updated)
    onFilterChange({
      search: searchTerm,
      types: updated,
    })
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    onFilterChange({
      search: e.target.value,
      types: selectedTypes,
    })
  }

  const clearFilters = () => {
    setSelectedTypes([])
    setSearchTerm("")
    onFilterChange({
      search: "",
      types: [],
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2">
        <Label htmlFor="search">Search Vessels</Label>
        <Input
          id="search"
          placeholder="Search by name or IMO..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="w-full"
        />
      </div>

      <div className="flex flex-col space-y-2">
        <Label>Vessel Type</Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between">
              {selectedTypes.length > 0 ? `${selectedTypes.length} selected` : "Select vessel types"}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0">
            <Command>
              <CommandInput placeholder="Search vessel type..." />
              <CommandList>
                <CommandEmpty>No vessel type found.</CommandEmpty>
                <CommandGroup>
                  {vesselTypes.map((type) => (
                    <CommandItem key={type.value} value={type.value} onSelect={() => handleTypeSelect(type.value)}>
                      <Check
                        className={cn("mr-2 h-4 w-4", selectedTypes.includes(type.value) ? "opacity-100" : "opacity-0")}
                      />
                      {type.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {(selectedTypes.length > 0 || searchTerm) && (
        <div className="flex flex-wrap gap-2">
          {selectedTypes.map((type) => (
            <Badge key={type} variant="secondary" className="flex items-center gap-1">
              {vesselTypes.find((t) => t.value === type)?.label}
              <X className="h-3 w-3 cursor-pointer" onClick={() => handleTypeSelect(type)} />
            </Badge>
          ))}
          {searchTerm && (
            <Badge variant="secondary" className="flex items-center gap-1">
              Search: {searchTerm}
              <X
                className="h-3 w-3 cursor-pointer"
                onClick={() => {
                  setSearchTerm("")
                  onFilterChange({
                    search: "",
                    types: selectedTypes,
                  })
                }}
              />
            </Badge>
          )}
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6">
            Clear all
          </Button>
        </div>
      )}
    </div>
  )
}

