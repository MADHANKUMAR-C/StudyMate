"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { QAInterface } from "@/components/qa-interface"
import { ModelStatus } from "@/components/model-status"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { VectorStore } from "@/lib/vector-store"
import { QAService } from "@/lib/qa-service"
import { EmbeddingService } from "@/lib/embeddings"
import { GraniteLLM } from "@/lib/granite-llm"
import type { PDFDocument } from "@/lib/types"
import { useRouter } from "next/navigation"
import { AlertCircle, Upload, FileText } from "lucide-react"

export default function QAPage() {
  const [documents, setDocuments] = useState<PDFDocument[]>([])
  const [qaService, setQAService] = useState<QAService | null>(null)
  const [isInitializing, setIsInitializing] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const initializeServices = async () => {
      try {
        // Load documents from sessionStorage
        const storedDocs = sessionStorage.getItem("studymate-documents")
        if (!storedDocs) {
          setError("No documents found. Please upload PDFs first.")
          return
        }

        const parsedDocs: PDFDocument[] = JSON.parse(storedDocs)
        setDocuments(parsedDocs)

        // Initialize services
        const vectorStore = new VectorStore()
        const embeddingService = EmbeddingService.getInstance()
        const graniteLLM = GraniteLLM.getInstance()

        // Initialize embedding service and LLM
        await embeddingService.initialize()
        await graniteLLM.initialize()

        // Add documents to vector store
        const allChunks = parsedDocs.flatMap((doc) => doc.chunks)
        await vectorStore.addChunks(allChunks)

        // Create QA service
        const service = new QAService(vectorStore)
        await service.initialize()
        setQAService(service)
      } catch (err) {
        console.error("Failed to initialize Q&A services:", err)
        setError("Failed to initialize AI services. Please try refreshing the page.")
      } finally {
        setIsInitializing(false)
      }
    }

    initializeServices()
  }, [])

  const goToUpload = () => {
    router.push("/upload")
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="ml-0 md:ml-64 min-h-screen p-6">
          <div className="max-w-2xl mx-auto mt-20">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="space-y-4">
                <p>{error}</p>
                <Button onClick={goToUpload} className="mt-4">
                  <Upload className="mr-2 h-4 w-4" />
                  Go to Upload
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        </main>
      </div>
    )
  }

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="ml-0 md:ml-64 min-h-screen p-6">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="space-y-2">
              <h1 className="text-3xl font-heading font-bold">Initializing AI Services</h1>
              <p className="text-muted-foreground">Setting up your personalized study assistant...</p>
            </div>

            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto" />
                  <div className="space-y-2">
                    <p className="font-medium">Loading AI Models</p>
                    <p className="text-sm text-muted-foreground">This may take a moment on first load...</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <ModelStatus />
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
          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-bold">Ask Questions</h1>
            <p className="text-muted-foreground">
              Ask questions about your uploaded documents and get AI-powered answers.
            </p>
          </div>

          {/* Document Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Loaded Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-2 px-3 py-1 bg-muted rounded-full text-sm">
                    <FileText className="h-3 w-3" />
                    <span>{doc.name}</span>
                    <span className="text-muted-foreground">({doc.chunks.length} chunks)</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Q&A Interface */}
          {qaService && <QAInterface qaService={qaService} />}
        </div>
      </main>
    </div>
  )
}
