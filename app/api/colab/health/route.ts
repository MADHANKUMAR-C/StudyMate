import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { colabUrl } = body

    if (!colabUrl) {
      return NextResponse.json({ error: "Colab URL is required" }, { status: 400 })
    }

    console.log("[v0] Checking Colab API health:", colabUrl)

    const response = await fetch(`${colabUrl}/health/`, {
      method: "GET",
      headers: {
        "ngrok-skip-browser-warning": "true",
      },
    })

    console.log("[v0] Health check response status:", response.status)

    if (!response.ok) {
      return NextResponse.json({ error: `Health check failed: ${response.status}` }, { status: response.status })
    }

    const data = await response.json()
    console.log("[v0] Health check successful:", data)

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Health check error:", error)
    return NextResponse.json({ error: "Failed to connect to Colab API" }, { status: 500 })
  }
}
