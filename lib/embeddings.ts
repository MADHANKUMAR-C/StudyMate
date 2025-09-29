import type { TextChunk } from "./types"

export class EmbeddingService {
  private static instance: EmbeddingService
  private model: any = null
  private embeddingCache: Map<string, number[]> = new Map()

  static getInstance(): EmbeddingService {
    if (!EmbeddingService.instance) {
      EmbeddingService.instance = new EmbeddingService()
    }
    return EmbeddingService.instance
  }

  async initialize() {
    // In a real implementation, this would load the sentence transformer model
    // For demo purposes, we'll simulate embeddings
    console.log("Embedding service initialized")
  }

  async generateEmbedding(text: string): Promise<number[]> {
    const cacheKey = this.hashText(text)
    if (this.embeddingCache.has(cacheKey)) {
      return this.embeddingCache.get(cacheKey)!
    }

    const embedding = this.simulateSemanticEmbedding(text)

    this.embeddingCache.set(cacheKey, embedding)
    return embedding
  }

  private simulateSemanticEmbedding(text: string): number[] {
    const lowerText = text.toLowerCase()
    const embedding = new Array(384).fill(0)

    const keywords = {
      machine_learning: ["machine", "learning", "algorithm", "model", "training", "prediction"],
      data_structures: ["tree", "graph", "array", "list", "node", "binary", "search"],
      statistics: ["mean", "median", "variance", "distribution", "probability", "standard"],
      programming: ["function", "variable", "loop", "condition", "class", "method"],
      mathematics: ["equation", "formula", "calculate", "theorem", "proof", "derivative"],
    }

    for (let i = 0; i < 384; i++) {
      embedding[i] = (Math.random() - 0.5) * 0.1
    }

    Object.entries(keywords).forEach(([category, words], categoryIndex) => {
      const categoryScore = words.reduce((score, word) => {
        const count = (lowerText.match(new RegExp(word, "g")) || []).length
        return score + count
      }, 0)

      if (categoryScore > 0) {
        const startIdx = categoryIndex * 76
        for (let i = 0; i < 76 && startIdx + i < 384; i++) {
          embedding[startIdx + i] += categoryScore * 0.3 * Math.random()
        }
      }
    })

    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0))
    return embedding.map((val) => val / magnitude)
  }

  private hashText(text: string): string {
    let hash = 0
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i)
      hash = (hash << 5) - hash + char
      hash = hash & hash
    }
    return hash.toString()
  }

  async generateEmbeddings(chunks: TextChunk[]): Promise<TextChunk[]> {
    const embeddedChunks = await Promise.all(
      chunks.map(async (chunk) => ({
        ...chunk,
        embedding: await this.generateEmbedding(chunk.content),
      })),
    )
    return embeddedChunks
  }

  cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error("Vectors must have the same length")
    }

    let dotProduct = 0
    let magnitudeA = 0
    let magnitudeB = 0

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      magnitudeA += a[i] * a[i]
      magnitudeB += b[i] * b[i]
    }

    magnitudeA = Math.sqrt(magnitudeA)
    magnitudeB = Math.sqrt(magnitudeB)

    if (magnitudeA === 0 || magnitudeB === 0) {
      return 0
    }

    return dotProduct / (magnitudeA * magnitudeB)
  }

  clearCache() {
    this.embeddingCache.clear()
  }

  getCacheSize(): number {
    return this.embeddingCache.size
  }
}
