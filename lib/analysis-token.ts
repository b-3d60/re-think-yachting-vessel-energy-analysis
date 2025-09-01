import { nanoid } from "nanoid"
import type { AnalysisState } from "./types"

// In a real app, this would be stored in a database
const analysisStore: Record<string, AnalysisState> = {}

export function generateAnalysisToken(analysisState: Omit<AnalysisState, "id" | "createdAt">): string {
  const id = nanoid(10) // Generate a short, unique ID
  const createdAt = new Date().toISOString()

  const fullState: AnalysisState = {
    ...analysisState,
    id,
    createdAt,
  }

  // Store the analysis state
  analysisStore[id] = fullState

  // In a real app, you would save this to a database
  // For now, we'll save to localStorage as well for persistence
  try {
    const existingStates = JSON.parse(localStorage.getItem("analysis-states") || "{}")
    existingStates[id] = fullState
    localStorage.setItem("analysis-states", JSON.stringify(existingStates))
  } catch (error) {
    console.error("Failed to save analysis state to localStorage:", error)
  }

  return id
}

export function getAnalysisState(token: string): AnalysisState | null {
  // First check in-memory store
  if (analysisStore[token]) {
    return analysisStore[token]
  }

  // Then check localStorage
  try {
    const existingStates = JSON.parse(localStorage.getItem("analysis-states") || "{}")
    if (existingStates[token]) {
      // Restore to in-memory store
      analysisStore[token] = existingStates[token]
      return existingStates[token]
    }
  } catch (error) {
    console.error("Failed to retrieve analysis state from localStorage:", error)
  }

  return null
}

export function getAllSavedAnalyses(): AnalysisState[] {
  try {
    const existingStates = JSON.parse(localStorage.getItem("analysis-states") || "{}")
    return Object.values(existingStates)
  } catch (error) {
    console.error("Failed to retrieve saved analyses from localStorage:", error)
    return []
  }
}

export function deleteAnalysisToken(token: string): boolean {
  try {
    // Remove from in-memory store
    delete analysisStore[token]

    // Remove from localStorage
    const existingStates = JSON.parse(localStorage.getItem("analysis-states") || "{}")
    if (existingStates[token]) {
      delete existingStates[token]
      localStorage.setItem("analysis-states", JSON.stringify(existingStates))
      return true
    }
  } catch (error) {
    console.error("Failed to delete analysis state:", error)
  }

  return false
}

