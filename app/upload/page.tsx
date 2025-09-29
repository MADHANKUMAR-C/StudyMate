"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { PDFUpload } from "@/components/pdf-upload"
import { ModelStatus } from "@/components/model-status"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { VectorStore } from "@/lib/vector-store"
import { EmbeddingService } from "@/lib/embeddings"
import type { PDFDocument } from "@/lib/types"
import { useRouter } from "next/navigation"
import { ArrowRight, FileText, Info } from "lucide-react"

// Initialize services
const vectorStore = new VectorStore()
const embeddingService = EmbeddingService.getInstance()

export default function UploadPage() {
  const [uploadedDocuments, setUploadedDocuments] = useState<PDFDocument[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const router = useRouter()

  const handleUploadComplete = async (documents: PDFDocument[]) => {
    setUploadedDocuments(documents)

    if (documents.length > 0) {
      setIsProcessing(true)
      try {
        // Initialize embedding service
        await embeddingService.initialize()

        // Clear existing data and add new chunks
        vectorStore.clear()
        const allChunks = documents.flatMap((doc) => doc.chunks)
        await vectorStore.addChunks(allChunks)

        console.log(`Processed ${allChunks.length} chunks from ${documents.length} documents`)
      } catch (error) {
        console.error("Failed to process documents:", error)
      } finally {
        setIsProcessing(false)
      }
    }
  }

  const proceedToQA = () => {
    // Store documents in sessionStorage for the Q&A page
    sessionStorage.setItem("studymate-documents", JSON.stringify(uploadedDocuments))
    router.push("/qa")
  }

  const totalChunks = uploadedDocuments.reduce((sum, doc) => sum + doc.chunks.length, 0)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="ml-0 md:ml-64 min-h-screen p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-bold">Upload Your Study Materials</h1>
            <p className="text-muted-foreground">
              Upload your PDF documents to get started with AI-powered question answering.
            </p>
          </div>

          {/* Model Status */}
          <ModelStatus />

          {/* Upload Instructions */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              <strong>Supported formats:</strong> PDF files up to 10MB each. For best results, upload lecture notes,
              textbooks, or research papers with clear text content.
            </AlertDescription>
          </Alert>

          {/* PDF Upload Component */}
          <PDFUpload onUploadComplete={handleUploadComplete} maxFiles={5} />

          {/* Processing Status */}
          {isProcessing && (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center space-y-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto" />
                  <p className="text-sm text-muted-foreground">Processing documents and generating embeddings...</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Summary and Next Steps */}
          {uploadedDocuments.length > 0 && !isProcessing && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Ready for Q&A
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-accent">{uploadedDocuments.length}</div>
                    <div className="text-sm text-muted-foreground">Documents</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-accent">{totalChunks}</div>
                    <div className="text-sm text-muted-foreground">Text Chunks</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-accent">
                      {Math.round(uploadedDocuments.reduce((sum, doc) => sum + doc.size, 0) / 1024)}
                    </div>
                    <div className="text-sm text-muted-foreground">KB Total</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-accent">Ready</div>
                    <div className="text-sm text-muted-foreground">Status</div>
                  </div>
                </div>

                <div className="flex justify-center pt-4">
                  <Button onClick={proceedToQA} size="lg" className="text-lg px-8">
                    Start Asking Questions
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Tips for Better Results</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Upload PDFs with clear, readable text (avoid scanned images)</li>
                <li>• Include multiple documents on related topics for comprehensive answers</li>
                <li>• Lecture notes, textbooks, and research papers work best</li>
                <li>• Ask specific questions rather than broad, general queries</li>
                <li>• Use natural language - ask questions as you would to a tutor</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
