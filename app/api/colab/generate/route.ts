import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, colabUrl } = body

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    if (!colabUrl) {
      return NextResponse.json({ error: "Colab URL is required" }, { status: 400 })
    }

    console.log("[v0] Proxying request to Colab API:", colabUrl)
    console.log("[v0] Prompt length:", prompt.length)

    const response = await fetch(`${colabUrl}/generate/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify({ prompt }),
    })

    console.log("[v0] Colab API response status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.log("[v0] Colab API error:", errorText)
      return NextResponse.json(
        { error: `Colab API error: ${response.status} ${response.statusText}` },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log("[v0] Colab API response received, length:", data.response?.length || 0)

    return NextResponse.json(data)
  } catch (error) {
    console.error("[v0] Proxy error:", error)
    return NextResponse.json({ error: "Failed to connect to Colab API" }, { status: 500 })
  }
}
