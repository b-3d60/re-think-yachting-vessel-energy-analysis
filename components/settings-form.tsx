"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Slider } from "@/components/ui/slider"

const apiFormSchema = z.object({
  marineTrafficApiKey: z.string().optional(),
  solcastApiKey: z.string().optional(),
})

const calculationFormSchema = z.object({
  solarPanelEfficiency: z.number().min(0).max(100),
  availableDeckArea: z.number().min(0),
  baseEnergyConsumption: z.number().min(0),
})

export default function SettingsForm() {
  const [activeTab, setActiveTab] = useState("api")

  const apiForm = useForm<z.infer<typeof apiFormSchema>>({
    resolver: zodResolver(apiFormSchema),
    defaultValues: {
      marineTrafficApiKey: "",
      solcastApiKey: "",
    },
  })

  const calculationForm = useForm<z.infer<typeof calculationFormSchema>>({
    resolver: zodResolver(calculationFormSchema),
    defaultValues: {
      solarPanelEfficiency: 20,
      availableDeckArea: 500,
      baseEnergyConsumption: 1000,
    },
  })

  function onApiSubmit(values: z.infer<typeof apiFormSchema>) {
    // This would save API keys to secure storage
    console.log(values)
    alert("API settings saved")
  }

  function onCalculationSubmit(values: z.infer<typeof calculationFormSchema>) {
    // This would update calculation parameters
    console.log(values)
    alert("Calculation settings saved")
  }

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="mb-4">
        <TabsTrigger value="api">API Configuration</TabsTrigger>
        <TabsTrigger value="calculation">Calculation Parameters</TabsTrigger>
      </TabsList>

      <TabsContent value="api">
        <Form {...apiForm}>
          <form onSubmit={apiForm.handleSubmit(onApiSubmit)} className="space-y-6">
            <FormField
              control={apiForm.control}
              name="marineTrafficApiKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>MarineTraffic API Key</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your MarineTraffic API key" {...field} />
                  </FormControl>
                  <FormDescription>Required to fetch vessel position data</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={apiForm.control}
              name="solcastApiKey"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Solcast API Key</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your Solcast API key" {...field} />
                  </FormControl>
                  <FormDescription>Required to fetch solar irradiance data</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit">Save API Settings</Button>
          </form>
        </Form>
      </TabsContent>

      <TabsContent value="calculation">
        <Form {...calculationForm}>
          <form onSubmit={calculationForm.handleSubmit(onCalculationSubmit)} className="space-y-6">
            <FormField
              control={calculationForm.control}
              name="solarPanelEfficiency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Solar Panel Efficiency (%): {field.value}</FormLabel>
                  <FormControl>
                    <Slider
                      min={0}
                      max={100}
                      step={1}
                      value={[field.value]}
                      onValueChange={(value) => field.onChange(value[0])}
                    />
                  </FormControl>
                  <FormDescription>Efficiency of solar panels used in calculations</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={calculationForm.control}
              name="availableDeckArea"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Available Deck Area (m²)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormDescription>Area available for solar panel installation</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={calculationForm.control}
              name="baseEnergyConsumption"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base Energy Consumption (kWh/day)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormDescription>Base energy consumption of the vessel</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit">Save Calculation Settings</Button>
          </form>
        </Form>
      </TabsContent>
    </Tabs>
  )
}

