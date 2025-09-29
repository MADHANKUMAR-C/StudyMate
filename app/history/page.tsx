"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import type { QASession } from "@/lib/types"
import { SessionManager } from "@/lib/session-manager"
import { History, Download, Trash2, Search, Calendar, MessageSquare, Brain, FileText } from "lucide-react"
import { cn } from "@/lib/utils"

export default function HistoryPage() {
  const [sessions, setSessions] = useState<QASession[]>([])
  const [filteredSessions, setFilteredSessions] = useState<QASession[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSession, setSelectedSession] = useState<QASession | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadSessions = async () => {
      try {
        const sessionManager = SessionManager.getInstance()
        const allSessions = await sessionManager.getAllSessions()
        setSessions(allSessions)
        setFilteredSessions(allSessions)
      } catch (error) {
        console.error("Failed to load sessions:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadSessions()
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredSessions(sessions)
      return
    }

    const filtered = sessions.filter((session) =>
      session.questions.some(
        (qa) =>
          qa.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          qa.answer.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    )
    setFilteredSessions(filtered)
  }, [searchQuery, sessions])

  const deleteSession = async (sessionId: string) => {
    try {
      const sessionManager = SessionManager.getInstance()
      await sessionManager.deleteSession(sessionId)
      const updatedSessions = sessions.filter((s) => s.id !== sessionId)
      setSessions(updatedSessions)
      setFilteredSessions(
        updatedSessions.filter(
          (session) =>
            !searchQuery.trim() ||
            session.questions.some(
              (qa) =>
                qa.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                qa.answer.toLowerCase().includes(searchQuery.toLowerCase()),
            ),
        ),
      )
      if (selectedSession?.id === sessionId) {
        setSelectedSession(null)
      }
    } catch (error) {
      console.error("Failed to delete session:", error)
    }
  }

  const exportSession = (session: QASession) => {
    const transcript = SessionManager.exportSessionTranscript(session)
    const blob = new Blob([transcript], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `studymate-session-${session.createdAt.toISOString().split("T")[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const clearAllSessions = async () => {
    if (confirm("Are you sure you want to delete all session history? This cannot be undone.")) {
      try {
        const sessionManager = SessionManager.getInstance()
        await sessionManager.clearAllSessions()
        setSessions([])
        setFilteredSessions([])
        setSelectedSession(null)
      } catch (error) {
        console.error("Failed to clear sessions:", error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="ml-0 md:ml-64 min-h-screen p-6">
          <div className="max-w-6xl mx-auto">
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="ml-0 md:ml-64 min-h-screen p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-heading font-bold flex items-center gap-2">
                <History className="h-8 w-8" />
                Session History
              </h1>
              <p className="text-muted-foreground">View and manage your Q&A session history</p>
            </div>

            {sessions.length > 0 && (
              <Button variant="outline" onClick={clearAllSessions}>
                <Trash2 className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>

          {sessions.length === 0 ? (
            <Alert>
              <MessageSquare className="h-4 w-4" />
              <AlertDescription>
                No session history found. Start asking questions to build your study history!
              </AlertDescription>
            </Alert>
          ) : (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Sessions List */}
              <div className="lg:col-span-1 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="font-heading text-lg">Search Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search questions and answers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredSessions.map((session) => (
                    <Card
                      key={session.id}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-muted/50",
                        selectedSession?.id === session.id && "ring-2 ring-accent",
                      )}
                      onClick={() => setSelectedSession(session)}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Badge variant="outline" className="text-xs">
                              <Calendar className="h-3 w-3 mr-1" />
                              {session.createdAt.toLocaleDateString()}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{session.questions.length} Q&As</span>
                          </div>
                          <p className="text-sm font-medium line-clamp-2">
                            {session.questions[0]?.question || "Empty session"}
                          </p>
                          <p className="text-xs text-muted-foreground">{session.createdAt.toLocaleTimeString()}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Session Details */}
              <div className="lg:col-span-2">
                {selectedSession ? (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <CardTitle className="font-heading">
                        Session from {selectedSession.createdAt.toLocaleDateString()}
                      </CardTitle>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => exportSession(selectedSession)}>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => deleteSession(selectedSession.id)}>
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6 max-h-96 overflow-y-auto">
                        {selectedSession.questions.map((qa, index) => (
                          <div key={qa.id} className="space-y-3">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                                <span className="text-sm font-medium text-accent">Q</span>
                              </div>
                              <div className="flex-1">
                                <p className="font-medium">{qa.question}</p>
                                <p className="text-xs text-muted-foreground mt-1">{qa.timestamp.toLocaleString()}</p>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <Brain className="h-4 w-4 text-primary" />
                              </div>
                              <div className="flex-1">
                                <p className="leading-relaxed">{qa.answer}</p>
                                {qa.sources.length > 0 && (
                                  <div className="mt-2 flex items-center gap-2">
                                    <FileText className="h-3 w-3 text-muted-foreground" />
                                    <span className="text-xs text-muted-foreground">
                                      Referenced {qa.sources.length} source{qa.sources.length > 1 ? "s" : ""}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {index < selectedSession.questions.length - 1 && <Separator />}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="flex items-center justify-center py-12">
                      <div className="text-center space-y-2">
                        <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto" />
                        <p className="text-muted-foreground">Select a session to view details</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
