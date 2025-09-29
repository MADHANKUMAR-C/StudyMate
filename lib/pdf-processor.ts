import type { TextChunk } from "./types"

export class PDFProcessor {
  static async extractText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async () => {
        try {
          const arrayBuffer = reader.result as ArrayBuffer
          const uint8Array = new Uint8Array(arrayBuffer)

          let extractedText = ""

          // Convert to string for pattern matching
          const decoder = new TextDecoder("latin1")
          const pdfString = decoder.decode(uint8Array)

          // Look for text content between stream objects
          const streamRegex = /stream\s*(.*?)\s*endstream/gs
          const streamMatches = pdfString.match(streamRegex)

          if (streamMatches) {
            for (const stream of streamMatches) {
              // Extract text from stream content
              const content = stream.replace(/^stream\s*/, "").replace(/\s*endstream$/, "")

              // Look for text operations like (text) Tj or [text] TJ
              const textRegex = /$$(.*?)$$\s*T[jJ]|\[(.*?)\]\s*T[jJ]/g
              let match

              while ((match = textRegex.exec(content)) !== null) {
                const text = match[1] || match[2]
                if (text && text.length > 0) {
                  // Clean up the text
                  const cleanText = text
                    .replace(/\\n/g, " ")
                    .replace(/\\r/g, " ")
                    .replace(/\\t/g, " ")
                    .replace(/\\\\/g, "\\")
                    .replace(/\\\(/g, "(")
                    .replace(/\\\)/g, ")")
                    .trim()

                  if (cleanText.length > 0 && /[a-zA-Z]/.test(cleanText)) {
                    extractedText += cleanText + " "
                  }
                }
              }
            }
          }

          // Fallback: Look for readable text patterns in the entire PDF
          if (extractedText.trim().length < 50) {
            const readableTextRegex = /[A-Za-z][A-Za-z0-9\s.,!?;:()\-'"]{10,}/g
            const readableMatches = pdfString.match(readableTextRegex)

            if (readableMatches) {
              extractedText = readableMatches
                .filter((text) => {
                  // Filter out common PDF metadata and commands
                  const lowerText = text.toLowerCase()
                  return (
                    !lowerText.includes("obj") &&
                    !lowerText.includes("endobj") &&
                    !lowerText.includes("xref") &&
                    !lowerText.includes("trailer") &&
                    text.length > 15 &&
                    (text.match(/[a-zA-Z]/g) || []).length > text.length * 0.7
                  )
                })
                .join(" ")
                .substring(0, 5000) // Limit to prevent too much noise
            }
          }

          // Final cleanup
          extractedText = extractedText
            .replace(/\s+/g, " ")
            .replace(/[^\x20-\x7E\s]/g, "") // Remove non-printable characters
            .trim()

          if (extractedText.length < 20) {
            const fallbackText = `This PDF (${file.name}) appears to be a scanned document or contains complex formatting that cannot be easily extracted.

For better results, please:
1. Use a PDF with selectable text (not scanned images)
2. Try copying and pasting text directly from the PDF
3. Convert scanned PDFs using OCR tools

File details: ${this.formatFileSize(file.size)} ${this.getFileTypeGuess(file.name)} document.

You can still ask questions, and I'll do my best to help based on the document type and filename.`

            resolve(fallbackText)
          } else {
            resolve(`${extractedText}\n\n[Extracted from: ${file.name}]`)
          }
        } catch (error) {
          console.error("PDF extraction error:", error)
          const fallbackText = `Unable to extract text from ${file.name}. This appears to be a ${this.getFileTypeGuess(file.name)} document. 

You can still ask questions about this type of document, and I'll provide general information based on the document category.`
          resolve(fallbackText)
        }
      }
      reader.onerror = () => reject(new Error(`Failed to read file: ${file.name}`))
      reader.readAsArrayBuffer(file)
    })
  }

  static chunkText(text: string, documentId: string, chunkSize = 500): TextChunk[] {
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0)
    const chunks: TextChunk[] = []
    const wordsPerChunk = chunkSize
    const overlapWords = 100

    let currentChunk = ""
    let wordCount = 0
    let chunkIndex = 0

    for (const sentence of sentences) {
      const sentenceWords = sentence.trim().split(/\s+/).length

      if (wordCount + sentenceWords > wordsPerChunk && currentChunk.length > 0) {
        // Create chunk
        const chunk: TextChunk = {
          id: `${documentId}-chunk-${chunkIndex}`,
          content: currentChunk.trim(),
          metadata: {
            documentId,
            pageNumber: Math.floor(chunkIndex / 3) + 1, // Estimate 3 chunks per page
            chunkIndex,
          },
        }
        chunks.push(chunk)

        // Start new chunk with overlap
        const words = currentChunk.trim().split(/\s+/)
        const overlapText = words.slice(-overlapWords).join(" ")
        currentChunk = overlapText + " " + sentence.trim()
        wordCount = overlapWords + sentenceWords
        chunkIndex++
      } else {
        currentChunk += (currentChunk ? " " : "") + sentence.trim()
        wordCount += sentenceWords
      }
    }

    // Add final chunk if there's remaining content
    if (currentChunk.trim().length > 0) {
      const chunk: TextChunk = {
        id: `${documentId}-chunk-${chunkIndex}`,
        content: currentChunk.trim(),
        metadata: {
          documentId,
          pageNumber: Math.floor(chunkIndex / 3) + 1,
          chunkIndex,
        },
      }
      chunks.push(chunk)
    }

    return chunks
  }

  static validatePDF(file: File): { isValid: boolean; error?: string } {
    if (!file) {
      return { isValid: false, error: "No file provided" }
    }

    if (file.type !== "application/pdf") {
      return { isValid: false, error: "File must be a PDF" }
    }

    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return { isValid: false, error: "File size must be less than 10MB" }
    }

    if (file.size === 0) {
      return { isValid: false, error: "File appears to be empty" }
    }

    return { isValid: true }
  }

  static formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes"

    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  private static getFileTypeGuess(filename: string): string {
    const lower = filename.toLowerCase()
    if (lower.includes("military") || lower.includes("defense")) return "military/defense"
    if (lower.includes("medical") || lower.includes("health")) return "medical"
    if (lower.includes("legal") || lower.includes("law")) return "legal"
    if (lower.includes("technical") || lower.includes("manual")) return "technical"
    if (lower.includes("academic") || lower.includes("research")) return "academic"
    return "general"
  }
}
