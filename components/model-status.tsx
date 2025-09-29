"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GraniteLLM } from "@/lib/granite-llm"
import { Brain, CheckCircle, Loader2, AlertCircle, ExternalLink } from "lucide-react"

export function ModelStatus() {
  const [modelInfo, setModelInfo] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isConnecting, setIsConnecting] = useState(false)
  const [apiUrl, setApiUrl] = useState("")
  const [showSetup, setShowSetup] = useState(false)

  useEffect(() => {
    const checkModelStatus = async () => {
      try {
        const llm = GraniteLLM.getInstance()
        const info = await llm.getModelInfo()
        setModelInfo(info)
        setIsLoading(false)
        if (info.needsSetup) {
          setShowSetup(true)
        }
      } catch (error) {
        console.error("Failed to get model status:", error)
        setIsLoading(false)
      }
    }

    checkModelStatus()
    const interval = setInterval(checkModelStatus, 3000)
    return () => clearInterval(interval)
  }, [])

  const connectToApi = async () => {
    if (!apiUrl.trim()) {
      alert("Please enter your Colab API URL")
      return
    }

    setIsConnecting(true)
    try {
      const llm = GraniteLLM.getInstance()
      await llm.initialize(apiUrl)
      const info = await llm.getModelInfo()
      setModelInfo(info)
      setShowSetup(false)
    } catch (error) {
      console.error("Failed to connect to API:", error)
      alert(`Failed to connect: ${error.message}`)
    } finally {
      setIsConnecting(false)
    }
  }

  const getStatusIcon = () => {
    if (modelInfo?.isLoading || isConnecting) return <Loader2 className="h-5 w-5 animate-spin" />
    if (modelInfo?.status === "loaded") return <CheckCircle className="h-5 w-5 text-green-500" />
    return <AlertCircle className="h-5 w-5 text-yellow-500" />
  }

  const getStatusBadge = () => {
    if (modelInfo?.isLoading || isConnecting) return <Badge variant="secondary">Connecting...</Badge>
    if (modelInfo?.status === "loaded") return <Badge className="bg-green-500">Ready</Badge>
    if (modelInfo?.status === "connected") return <Badge className="bg-blue-500">Connected</Badge>
    if (modelInfo?.status === "not configured") return <Badge variant="outline">Setup Required</Badge>
    return <Badge variant="destructive">Disconnected</Badge>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2">
          <Brain className="h-5 w-5" />
          AI Model Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <span className="font-medium">IBM Granite 3.3-2B Instruct</span>
            </div>
            {getStatusBadge()}
          </div>

          {showSetup && (
            <div className="space-y-3 p-4 bg-muted rounded-lg">
              <h4 className="font-medium">Connect to Colab API</h4>
              <p className="text-sm text-muted-foreground">
                Enter your ngrok URL from Google Colab. Your URL should look like: https://2f90e8549c16.ngrok-free.app
              </p>
              <div className="flex gap-2">
                <Input
                  placeholder="https://2f90e8549c16.ngrok-free.app"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={connectToApi} disabled={isConnecting}>
                  {isConnecting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Connect"}
                </Button>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p>1. Run the generate.py code in Google Colab</p>
                <p>2. Wait for "Loading checkpoint shards: 100%" message</p>
                <p>3. Copy the ngrok URL from the output</p>
                <p>4. Paste it above and click Connect</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open("https://colab.research.google.com", "_blank")}
                className="w-full"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Google Colab
              </Button>
            </div>
          )}

          {modelInfo?.apiUrl && (
            <div className="text-sm">
              <span className="text-muted-foreground">API URL: </span>
              <code className="bg-muted px-1 rounded text-xs">{modelInfo.apiUrl}</code>
              {modelInfo?.device && <span className="ml-2 text-muted-foreground">({modelInfo.device})</span>}
            </div>
          )}

          {(modelInfo?.isLoading || isConnecting) && (
            <div className="space-y-2">
              <Progress value={modelInfo?.loadingProgress || 50} className="w-full" />
              <p className="text-sm text-muted-foreground">
                {modelInfo?.loadingMessage || "Connecting to Colab API..."}
              </p>
            </div>
          )}

          {!showSetup && modelInfo?.status !== "loaded" && !isConnecting && (
            <Button onClick={() => setShowSetup(true)} className="w-full" variant="outline">
              <Brain className="h-4 w-4 mr-2" />
              Setup Colab Connection
            </Button>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium">Capabilities:</p>
            <div className="flex flex-wrap gap-1">
              {["Question Answering", "Context Analysis", "Educational Explanations", "Source Attribution"].map(
                (capability) => (
                  <Badge key={capability} variant="outline" className="text-xs">
                    {capability}
                  </Badge>
                ),
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
