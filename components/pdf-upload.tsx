"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { PDFProcessor } from "@/lib/pdf-processor"
import type { PDFDocument } from "@/lib/types"
import { Upload, FileText, X, CheckCircle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface PDFUploadProps {
  onUploadComplete: (documents: PDFDocument[]) => void
  maxFiles?: number
}

export function PDFUpload({ onUploadComplete, maxFiles = 5 }: PDFUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<PDFDocument[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setError(null)
      setIsProcessing(true)
      setProcessingProgress(0)

      try {
        const newDocuments: PDFDocument[] = []

        for (let i = 0; i < acceptedFiles.length; i++) {
          const file = acceptedFiles[i]

          // Validate PDF
          const validation = PDFProcessor.validatePDF(file)
          if (!validation.isValid) {
            throw new Error(`${file.name}: ${validation.error}`)
          }

          // Extract text
          const text = await PDFProcessor.extractText(file)

          // Create chunks
          const documentId = `doc-${Date.now()}-${i}`
          const chunks = PDFProcessor.chunkText(text, documentId)

          const document: PDFDocument = {
            id: documentId,
            name: file.name,
            size: file.size,
            uploadedAt: new Date(),
            chunks,
          }

          newDocuments.push(document)
          setProcessingProgress(((i + 1) / acceptedFiles.length) * 100)
        }

        const allDocuments = [...uploadedFiles, ...newDocuments]
        setUploadedFiles(allDocuments)
        onUploadComplete(allDocuments)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to process PDF files")
      } finally {
        setIsProcessing(false)
        setProcessingProgress(0)
      }
    },
    [uploadedFiles, onUploadComplete],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: maxFiles - uploadedFiles.length,
    disabled: isProcessing || uploadedFiles.length >= maxFiles,
  })

  const removeFile = (documentId: string) => {
    const filtered = uploadedFiles.filter((doc) => doc.id !== documentId)
    setUploadedFiles(filtered)
    onUploadComplete(filtered)
  }

  const clearAll = () => {
    setUploadedFiles([])
    onUploadComplete([])
    setError(null)
  }

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading">Upload PDF Documents</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
              isDragActive ? "border-accent bg-accent/5" : "border-border hover:border-accent/50",
              isProcessing && "cursor-not-allowed opacity-50",
              uploadedFiles.length >= maxFiles && "cursor-not-allowed opacity-50",
            )}
          >
            <input {...getInputProps()} />
            <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />

            {uploadedFiles.length >= maxFiles ? (
              <p className="text-lg font-medium text-muted-foreground">Maximum {maxFiles} files reached</p>
            ) : isDragActive ? (
              <p className="text-lg font-medium text-accent">Drop your PDFs here...</p>
            ) : (
              <div className="space-y-2">
                <p className="text-lg font-medium">Drag & drop PDF files here, or click to select</p>
                <p className="text-sm text-muted-foreground">Maximum {maxFiles} files, up to 10MB each</p>
              </div>
            )}
          </div>

          {isProcessing && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Processing PDFs...</span>
                <span>{Math.round(processingProgress)}%</span>
              </div>
              <Progress value={processingProgress} className="w-full" />
            </div>
          )}

          {error && (
            <Alert className="mt-4" variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-heading">Uploaded Documents</CardTitle>
            <Button variant="outline" size="sm" onClick={clearAll}>
              Clear All
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {uploadedFiles.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-5 w-5 text-accent" />
                    <div>
                      <p className="font-medium text-sm">{doc.name}</p>
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <span>{PDFProcessor.formatFileSize(doc.size)}</span>
                        <span>•</span>
                        <span>{doc.chunks.length} chunks</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="text-xs">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Processed
                    </Badge>
                    <Button variant="ghost" size="sm" onClick={() => removeFile(doc.id)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
