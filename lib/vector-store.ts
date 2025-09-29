import type { TextChunk, SearchResult } from "./types"
import { EmbeddingService } from "./embeddings"

export class VectorStore {
  private chunks: TextChunk[] = []
  private embeddingService: EmbeddingService
  private documentIndex: Map<string, TextChunk[]> = new Map()

  constructor() {
    this.embeddingService = EmbeddingService.getInstance()
  }

  async addChunks(chunks: TextChunk[]) {
    const embeddedChunks = await this.embeddingService.generateEmbeddings(chunks)
    this.chunks.push(...embeddedChunks)

    embeddedChunks.forEach((chunk) => {
      const docId = chunk.metadata.documentId
      if (!this.documentIndex.has(docId)) {
        this.documentIndex.set(docId, [])
      }
      this.documentIndex.get(docId)!.push(chunk)
    })
  }

  async search(
    query: string,
    topK = 3,
    options: {
      documentIds?: string[]
      minScore?: number
      diversityBoost?: boolean
    } = {},
  ): Promise<SearchResult[]> {
    if (this.chunks.length === 0) {
      return []
    }

    const queryEmbedding = await this.embeddingService.generateEmbedding(query)

    let searchChunks = this.chunks
    if (options.documentIds && options.documentIds.length > 0) {
      searchChunks = this.chunks.filter((chunk) => options.documentIds!.includes(chunk.metadata.documentId))
    }

    const results = searchChunks
      .filter((chunk) => chunk.embedding)
      .map((chunk) => {
        const score = this.embeddingService.cosineSimilarity(queryEmbedding, chunk.embedding!)
        return { chunk, score }
      })
      .filter((result) => !options.minScore || result.score >= options.minScore)
      .sort((a, b) => b.score - a.score)

    if (options.diversityBoost) {
      return this.diversifyResults(results, topK)
    }

    return results.slice(0, topK)
  }

  private diversifyResults(results: SearchResult[], topK: number): SearchResult[] {
    const diversified: SearchResult[] = []
    const documentCounts: Map<string, number> = new Map()
    const maxPerDocument = Math.max(1, Math.floor(topK / 2))

    for (const result of results) {
      const docId = result.chunk.metadata.documentId
      const currentCount = documentCounts.get(docId) || 0

      if (currentCount < maxPerDocument) {
        diversified.push(result)
        documentCounts.set(docId, currentCount + 1)

        if (diversified.length >= topK) {
          break
        }
      }
    }

    if (diversified.length < topK) {
      for (const result of results) {
        if (!diversified.includes(result)) {
          diversified.push(result)
          if (diversified.length >= topK) {
            break
          }
        }
      }
    }

    return diversified
  }

  async searchInDocuments(query: string, documentIds: string[], topK = 3): Promise<SearchResult[]> {
    return this.search(query, topK, { documentIds })
  }

  async findSimilarChunks(chunkId: string, topK = 3): Promise<SearchResult[]> {
    const targetChunk = this.chunks.find((chunk) => chunk.id === chunkId)
    if (!targetChunk || !targetChunk.embedding) {
      return []
    }

    const results = this.chunks
      .filter((chunk) => chunk.id !== chunkId && chunk.embedding)
      .map((chunk) => ({
        chunk,
        score: this.embeddingService.cosineSimilarity(targetChunk.embedding!, chunk.embedding!),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)

    return results
  }

  clear() {
    this.chunks = []
    this.documentIndex.clear()
  }

  getChunksByDocument(documentId: string): TextChunk[] {
    return this.documentIndex.get(documentId) || []
  }

  getDocumentIds(): string[] {
    return Array.from(this.documentIndex.keys())
  }

  getStats() {
    return {
      totalChunks: this.chunks.length,
      documentsCount: this.documentIndex.size,
      embeddedChunks: this.chunks.filter((chunk) => chunk.embedding).length,
      cacheSize: this.embeddingService.getCacheSize(),
    }
  }
}
