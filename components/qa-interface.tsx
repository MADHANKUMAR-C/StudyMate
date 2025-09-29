"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { QAService } from "@/lib/qa-service"
import type { QAPair, SearchResult } from "@/lib/types"
import { Send, MessageSquare, FileText, ChevronDown, Clock, Zap, Brain, Download, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface QAInterfaceProps {
  qaService: QAService
}

export function QAInterface({ qaService }: QAInterfaceProps) {
  const [question, setQuestion] = useState("")
  const [isAsking, setIsAsking] = useState(false)
  const [currentAnswer, setCurrentAnswer] = useState<{
    answer: string
    sources: SearchResult[]
    confidence: number
    processingTime: number
  } | null>(null)
  const [conversationHistory, setConversationHistory] = useState<QAPair[]>([])
  const [error, setError] = useState<string | null>(null)

  const handleAskQuestion = async () => {
    if (!question.trim() || isAsking) return

    setIsAsking(true)
    setError(null)
    setCurrentAnswer(null)

    try {
      const result = await qaService.askQuestion(question)
      console.log("[v0] QA Response received:", result)
      console.log("[v0] Answer text:", result.answer)
      console.log("[v0] Answer length:", result.answer?.length)
      setCurrentAnswer(result)

      // Update conversation history
      const history = qaService.getConversationHistory()
      setConversationHistory(history)

      setQuestion("")
    } catch (err) {
      console.log("[v0] QA Error:", err)
      setError(err instanceof Error ? err.message : "Failed to get answer")
    } finally {
      setIsAsking(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleAskQuestion()
    }
  }

  const clearHistory = () => {
    qaService.clearHistory()
    setConversationHistory([])
    setCurrentAnswer(null)
  }

  const downloadTranscript = () => {
    const transcript = qaService.exportTranscript()
    const blob = new Blob([transcript], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `studymate-session-${new Date().toISOString().split("T")[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return "text-green-600"
    if (confidence >= 0.6) return "text-yellow-600"
    return "text-red-600"
  }

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return "High"
    if (confidence >= 0.6) return "Medium"
    return "Low"
  }

  return (
    <div className="space-y-6">
      {/* Question Input */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Ask a Question
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="What would you like to know about your documents?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
              disabled={isAsking}
            />
            <Button onClick={handleAskQuestion} disabled={isAsking || !question.trim()} size="default">
              {isAsking ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Example Questions */}
          <div className="mt-4 space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Example questions:</p>
            <div className="flex flex-wrap gap-2">
              {[
                "What is machine learning?",
                "Explain the difference between supervised and unsupervised learning",
                "How does a binary search tree work?",
                "What are the main types of data structures?",
              ].map((example) => (
                <Button
                  key={example}
                  variant="outline"
                  size="sm"
                  className="text-xs bg-transparent"
                  onClick={() => setQuestion(example)}
                  disabled={isAsking}
                >
                  {example}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Current Answer */}
      {currentAnswer && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI Answer
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Badge variant="outline" className="text-xs">
                  <Zap className="h-3 w-3 mr-1" />
                  {currentAnswer.processingTime.toFixed(0)}ms
                </Badge>
                <Badge variant="outline" className={cn("text-xs", getConfidenceColor(currentAnswer.confidence))}>
                  {getConfidenceLabel(currentAnswer.confidence)} Confidence
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              {currentAnswer.answer ? (
                <p className="leading-relaxed">{currentAnswer.answer}</p>
              ) : (
                <div className="space-y-2">
                  <p className="text-muted-foreground italic">No response generated</p>
                  <p className="text-xs text-muted-foreground">
                    Debug: Response length = {currentAnswer.answer?.length || 0}
                  </p>
                </div>
              )}
            </div>

            {/* Sources */}
            {currentAnswer.sources.length > 0 && (
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      View Sources ({currentAnswer.sources.length})
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 mt-3">
                  {currentAnswer.sources.map((source, index) => (
                    <div key={source.chunk.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-accent" />
                          <span className="text-sm font-medium">
                            Source {index + 1} - Page {source.chunk.metadata.pageNumber}
                          </span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {(source.score * 100).toFixed(1)}% match
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {source.chunk.content.substring(0, 200)}
                        {source.chunk.content.length > 200 && "..."}
                      </p>
                    </div>
                  ))}
                </CollapsibleContent>
              </Collapsible>
            )}
          </CardContent>
        </Card>
      )}

      {/* Conversation History */}
      {conversationHistory.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-heading flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Session History ({conversationHistory.length})
            </CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={downloadTranscript}>
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={clearHistory}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {conversationHistory.map((qa, index) => (
                <div key={qa.id} className="space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <span className="text-xs font-medium text-accent">Q</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{qa.question}</p>
                      <p className="text-xs text-muted-foreground">{qa.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <Brain className="h-3 w-3 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed">{qa.answer}</p>
                      {qa.sources.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Referenced {qa.sources.length} source{qa.sources.length > 1 ? "s" : ""}
                        </p>
                      )}
                    </div>
                  </div>

                  {index < conversationHistory.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
