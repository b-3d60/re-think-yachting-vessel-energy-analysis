"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Vessel } from "@/lib/types"
import { Save, Trash2, FolderOpen } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

export interface Portfolio {
  id: string
  name: string
  vesselIds: string[]
  createdAt: string
  updatedAt: string
}

interface PortfolioManagerProps {
  vessels: Vessel[]
  selectedVesselIds: string[]
  onLoadPortfolio: (vesselIds: string[]) => void
}

export default function PortfolioManager({ vessels, selectedVesselIds, onLoadPortfolio }: PortfolioManagerProps) {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([])
  const [newPortfolioName, setNewPortfolioName] = useState("")
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string | null>(null)
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [loadDialogOpen, setLoadDialogOpen] = useState(false)

  // Load portfolios from localStorage on component mount
  useEffect(() => {
    const savedPortfolios = localStorage.getItem("vessel-portfolios")
    if (savedPortfolios) {
      try {
        setPortfolios(JSON.parse(savedPortfolios))
      } catch (error) {
        console.error("Failed to parse saved portfolios:", error)
      }
    }
  }, [])

  // Save portfolios to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("vessel-portfolios", JSON.stringify(portfolios))
  }, [portfolios])

  const handleSavePortfolio = () => {
    if (!newPortfolioName.trim()) {
      toast({
        title: "Portfolio name required",
        description: "Please enter a name for your portfolio",
        variant: "destructive",
      })
      return
    }

    if (selectedVesselIds.length === 0) {
      toast({
        title: "No vessels selected",
        description: "Please select at least one vessel to save in your portfolio",
        variant: "destructive",
      })
      return
    }

    const now = new Date().toISOString()
    const existingPortfolioIndex = portfolios.findIndex((p) => p.name === newPortfolioName)

    if (existingPortfolioIndex >= 0) {
      // Update existing portfolio
      const updatedPortfolios = [...portfolios]
      updatedPortfolios[existingPortfolioIndex] = {
        ...updatedPortfolios[existingPortfolioIndex],
        vesselIds: selectedVesselIds,
        updatedAt: now,
      }
      setPortfolios(updatedPortfolios)
      toast({
        title: "Portfolio updated",
        description: `Updated portfolio "${newPortfolioName}" with ${selectedVesselIds.length} vessels`,
      })
    } else {
      // Create new portfolio
      const newPortfolio: Portfolio = {
        id: `portfolio-${Date.now()}`,
        name: newPortfolioName,
        vesselIds: selectedVesselIds,
        createdAt: now,
        updatedAt: now,
      }
      setPortfolios([...portfolios, newPortfolio])
      toast({
        title: "Portfolio saved",
        description: `Saved new portfolio "${newPortfolioName}" with ${selectedVesselIds.length} vessels`,
      })
    }

    setNewPortfolioName("")
    setSaveDialogOpen(false)
  }

  const handleLoadPortfolio = () => {
    if (!selectedPortfolioId) return

    const portfolio = portfolios.find((p) => p.id === selectedPortfolioId)
    if (portfolio) {
      onLoadPortfolio(portfolio.vesselIds)
      toast({
        title: "Portfolio loaded",
        description: `Loaded portfolio "${portfolio.name}" with ${portfolio.vesselIds.length} vessels`,
      })
    }
    setLoadDialogOpen(false)
  }

  const handleDeletePortfolio = (portfolioId: string) => {
    const portfolio = portfolios.find((p) => p.id === portfolioId)
    if (!portfolio) return

    setPortfolios(portfolios.filter((p) => p.id !== portfolioId))
    toast({
      title: "Portfolio deleted",
      description: `Deleted portfolio "${portfolio.name}"`,
      variant: "destructive",
    })

    if (selectedPortfolioId === portfolioId) {
      setSelectedPortfolioId(null)
    }
  }

  return (
    <div className="flex space-x-2">
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <Save className="h-4 w-4" />
            Save Portfolio
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Vessel Portfolio</DialogTitle>
            <DialogDescription>Save your selected vessels as a portfolio for future analysis.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="portfolio-name">Portfolio Name</Label>
              <Input
                id="portfolio-name"
                placeholder="Enter portfolio name"
                value={newPortfolioName}
                onChange={(e) => setNewPortfolioName(e.target.value)}
              />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Selected vessels: {selectedVesselIds.length}</p>
              <ul className="mt-2 text-sm">
                {selectedVesselIds.slice(0, 3).map((id) => {
                  const vessel = vessels.find((v) => v.id === id)
                  return vessel ? <li key={id}>{vessel.name}</li> : null
                })}
                {selectedVesselIds.length > 3 && <li>...and {selectedVesselIds.length - 3} more</li>}
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePortfolio}>Save Portfolio</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={loadDialogOpen} onOpenChange={setLoadDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4" />
            Load Portfolio
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Load Vessel Portfolio</DialogTitle>
            <DialogDescription>Select a saved portfolio to load.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {portfolios.length === 0 ? (
              <p className="text-center text-muted-foreground">No saved portfolios found</p>
            ) : (
              <div className="space-y-4">
                <Select value={selectedPortfolioId || ""} onValueChange={setSelectedPortfolioId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a portfolio" />
                  </SelectTrigger>
                  <SelectContent>
                    {portfolios.map((portfolio) => (
                      <SelectItem key={portfolio.id} value={portfolio.id}>
                        {portfolio.name} ({portfolio.vesselIds.length} vessels)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {selectedPortfolioId && (
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium">
                        {portfolios.find((p) => p.id === selectedPortfolioId)?.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {portfolios.find((p) => p.id === selectedPortfolioId)?.vesselIds.length} vessels
                      </p>
                    </div>
                    <Button variant="destructive" size="sm" onClick={() => handleDeletePortfolio(selectedPortfolioId)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLoadDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleLoadPortfolio} disabled={!selectedPortfolioId}>
              Load Portfolio
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

