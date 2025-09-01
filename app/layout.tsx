import type React from "react"
import type { Metadata } from "next"
import { Space_Mono, Orbitron } from "next/font/google"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
})

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-display",
})

export const metadata: Metadata = {
  title: "Vessel Energy Analysis Tool",
  description: "Analyze vessel energy consumption and solar irradiance",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${spaceMono.variable} ${orbitron.variable} font-sans`}>
        <div className="min-h-screen bg-background web3-grid-bg">
          {children}
          <Toaster />
        </div>
      </body>
    </html>
  )
}

