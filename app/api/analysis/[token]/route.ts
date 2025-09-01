import { NextResponse } from "next/server"
import { getAnalysisState } from "@/lib/analysis-token"

export async function GET(request: Request, { params }: { params: { token: string } }) {
  const { token } = params

  if (!token) {
    return NextResponse.json({ error: "Token is required" }, { status: 400 })
  }

  const analysisState = getAnalysisState(token)

  if (!analysisState) {
    return NextResponse.json({ error: "Analysis not found" }, { status: 404 })
  }

  return NextResponse.json(analysisState)
}

