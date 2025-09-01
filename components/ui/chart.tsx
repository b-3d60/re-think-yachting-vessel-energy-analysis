"use client"

import * as React from "react"
import { Tooltip, type TooltipProps } from "recharts"
import { cn } from "@/lib/utils"

// Format: { THEME_NAME: CSS_SELECTOR }
const THEMES = { light: "", dark: ".dark" } as const

export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    color?: string
    icon?: React.ComponentType
  }
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps>({ config: {} })

function useChart() {
  const context = React.useContext(ChartContext)
  return context
}

const ChartContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    config?: ChartConfig
  }
>(({ className, children, config = {}, ...props }, ref) => {
  return (
    <ChartContext.Provider value={{ config }}>
      <div
        ref={ref}
        className={cn("w-full", className)}
        style={
          Object.keys(config).length
            ? {
                ...Object.fromEntries(Object.entries(config).map(([key, value]) => [`--color-${key}`, value.color])),
              }
            : undefined
        }
        {...props}
      >
        {children}
      </div>
    </ChartContext.Provider>
  )
})
ChartContainer.displayName = "ChartContainer"

// Custom wrapper for Recharts Tooltip that passes our context
const ChartTooltip = (props: React.ComponentProps<typeof Tooltip>) => {
  return <Tooltip {...props} />
}

// Custom tooltip content component
const ChartTooltipContent = React.forwardRef<
  HTMLDivElement,
  Omit<TooltipProps, "content"> & {
    className?: string
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot" | "dashed"
    nameKey?: string
    labelKey?: string
    labelClassName?: string
  }
>(
  (
    {
      active,
      payload,
      className,
      indicator = "dot",
      hideLabel = false,
      hideIndicator = false,
      label,
      labelFormatter,
      labelClassName,
      formatter,
      nameKey,
      labelKey,
    },
    ref,
  ) => {
    const { config } = useChart()

    const tooltipLabel = React.useMemo(() => {
      if (hideLabel || !active || !payload?.length) {
        return null
      }

      const [item] = payload
      const value = labelFormatter ? labelFormatter(label, payload) : label

      return value ? <div className={cn("font-medium", labelClassName)}>{value}</div> : null
    }, [label, labelFormatter, payload, hideLabel, labelClassName, active])

    if (!active || !payload?.length) {
      return null
    }

    return (
      <div
        ref={ref}
        className={cn(
          "grid min-w-[8rem] items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl",
          className,
        )}
      >
        {tooltipLabel}
        <div className="grid gap-1.5">
          {payload.map((item, index) => {
            const key = nameKey || item.name || item.dataKey || "value"
            const itemConfig = config[key]
            const indicatorColor = item.color || item.stroke || item.fill

            return (
              <div
                key={`${item.dataKey}-${index}`}
                className={cn("flex w-full items-center gap-2", indicator === "dot" && "items-center")}
              >
                {!hideIndicator && (
                  <div
                    className={cn("h-2.5 w-2.5 shrink-0 rounded-[2px]")}
                    style={{ backgroundColor: indicatorColor }}
                  />
                )}
                <div className="flex flex-1 justify-between items-center">
                  <span className="text-muted-foreground">{itemConfig?.label || item.name}</span>
                  {item.value !== undefined && (
                    <span className="font-mono font-medium tabular-nums text-foreground">
                      {formatter ? formatter(item.value, item.name, item, index) : item.value.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  },
)
ChartTooltipContent.displayName = "ChartTooltipContent"

export { ChartContainer, ChartTooltip, ChartTooltipContent, useChart }

