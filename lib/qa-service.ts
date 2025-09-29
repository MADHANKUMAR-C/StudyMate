import type { QAPair, SearchResult, QASession } from "./types"
import type { VectorStore } from "./vector-store"
import { GraniteLLM } from "./granite-llm"
import { SessionManager } from "./session-manager"

export class QAService {
  private vectorStore: VectorStore
  private llm: GraniteLLM
  private sessionManager: SessionManager
  private currentSession: QASession | null = null

  constructor(vectorStore: VectorStore) {
    this.vectorStore = vectorStore
    this.llm = GraniteLLM.getInstance()
    this.sessionManager = SessionManager.getInstance()
  }

  async initialize() {
    await this.llm.initialize()
    this.currentSession = await this.sessionManager.createSession()
  }

  async askQuestion(question: string): Promise<{
    answer: string
    sources: SearchResult[]
    confidence: number
    processingTime: number
  }> {
    const startTime = performance.now()

    try {
      // Step 1: Semantic search for relevant context
      const searchResults = await this.vectorStore.search(question, 5, {
        minScore: 0.1,
        diversityBoost: true,
      })

      // Step 2: Generate answer using Granite LLM
      const result = await this.llm.generateAnswer(question, searchResults)

      // Step 3: Store in current session
      if (this.currentSession) {
        const qaPair: QAPair = {
          id: `qa-${Date.now()}`,
          question,
          answer: result.answer,
          sources: result.sources,
          timestamp: new Date(),
        }

        await this.sessionManager.addQuestionToSession(this.currentSession.id, qaPair)
      }

      const processingTime = performance.now() - startTime

      return {
        answer: result.answer,
        sources: result.sources,
        confidence: result.confidence,
        processingTime,
      }
    } catch (error) {
      console.error("QA Service error:", error)
      throw new Error("Failed to process question")
    }
  }

  getConversationHistory(): QAPair[] {
    return this.currentSession?.questions || []
  }

  async clearHistory() {
    if (this.currentSession) {
      await this.sessionManager.deleteSession(this.currentSession.id)
      this.currentSession = await this.sessionManager.createSession()
    }
  }

  exportTranscript(): string {
    if (!this.currentSession) {
      return "No active session found."
    }
    return SessionManager.exportSessionTranscript(this.currentSession)
  }

  async getServiceStatus() {
    const vectorStats = this.vectorStore.getStats()
    const llmInfo = await this.llm.getModelInfo()
    const storageStats = this.sessionManager.getStorageStats()

    return {
      vectorStore: {
        ready: vectorStats.totalChunks > 0,
        ...vectorStats,
      },
      llm: llmInfo,
      session: {
        active: this.currentSession !== null,
        currentQuestions: this.currentSession?.questions.length || 0,
        ...storageStats,
      },
    }
  }

  getCurrentSessionId(): string | null {
    return this.currentSession?.id || null
  }
}
