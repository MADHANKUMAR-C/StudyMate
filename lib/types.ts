export interface PDFDocument {
  id: string
  name: string
  size: number
  uploadedAt: Date
  chunks: TextChunk[]
}

export interface TextChunk {
  id: string
  content: string
  metadata: {
    documentId: string
    pageNumber: number
    chunkIndex: number
  }
  embedding?: number[]
}

export interface QASession {
  id: string
  createdAt: Date
  questions: QAPair[]
}

export interface QAPair {
  id: string
  question: string
  answer: string
  sources: TextChunk[]
  timestamp: Date
}

export interface SearchResult {
  chunk: TextChunk
  score: number
}
