import type { SearchResult } from "./types"

export class GraniteLLM {
  private static instance: GraniteLLM
  private apiUrl = "http://localhost:8000" // Default to local server
  private isConnected = false
  private isLoading = false
  private loadingProgress = 0
  private loadingMessage = ""

  static getInstance(): GraniteLLM {
    if (!GraniteLLM.instance) {
      GraniteLLM.instance = new GraniteLLM()
    }
    return GraniteLLM.instance
  }

  async initialize() {
    if (this.isLoading || this.isConnected) {
      return
    }

    this.isLoading = true
    this.loadingProgress = 0

    try {
      console.log("[v0] Connecting to local Granite server:", this.apiUrl)
      this.loadingMessage = "Connecting to local Granite server..."
      this.loadingProgress = 20
      await new Promise((resolve) => setTimeout(resolve, 500))

      this.loadingMessage = "Testing API connection..."
      this.loadingProgress = 50

      console.log("[v0] Testing local server connection...")
      const healthResponse = await fetch(`${this.apiUrl}/health`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      console.log("[v0] Health check response status:", healthResponse.status)

      if (!healthResponse.ok) {
        if (healthResponse.status === 503) {
          throw new Error("Local server is starting up. Please wait for the model to load completely.")
        }
        throw new Error(`Health check failed: ${healthResponse.status}`)
      }

      const healthData = await healthResponse.json()
      console.log("[v0] Health check successful:", healthData)

      this.loadingMessage = "Local API connection established!"
      this.loadingProgress = 100
      await new Promise((resolve) => setTimeout(resolve, 200))

      console.log("[v0] Connected to local Granite server successfully")
      this.isConnected = true
    } catch (error) {
      console.error("[v0] Failed to connect to local server:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Cannot reach local server. Make sure the Python server is running on localhost:8000")
      }
      throw error
    } finally {
      this.isLoading = false
      this.loadingProgress = 0
      this.loadingMessage = ""
    }
  }

  async generateAnswer(
    question: string,
    searchResults: SearchResult[],
  ): Promise<{
    answer: string
    sources: SearchResult[]
    confidence: number
  }> {
    if (!this.isConnected) {
      throw new Error("Not connected to local server. Make sure the Python server is running.")
    }

    const context = this.prepareContext(searchResults)
    const prompt = this.constructPrompt(question, context)

    try {
      const response = await fetch(`${this.apiUrl}/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt,
          max_tokens: 512,
          temperature: 0.7,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || `API request failed: ${response.status}`)
      }

      const data = await response.json()
      const confidence = this.calculateConfidence(question, searchResults)

      let answer = data.response
      if (answer.includes("Answer:")) {
        answer = answer.split("Answer:").pop()?.trim() || answer
      }

      return {
        answer,
        sources: searchResults,
        confidence,
      }
    } catch (error) {
      console.error("Error generating answer:", error)
      if (error instanceof TypeError && error.message.includes("fetch")) {
        throw new Error("Lost connection to local server. Please check if the Python server is still running.")
      }
      throw new Error("Failed to generate answer from local server")
    }
  }

  private prepareContext(searchResults: SearchResult[]): string {
    if (searchResults.length === 0) {
      return "No relevant context found."
    }

    return searchResults
      .map((result, index) => {
        const docName = result.chunk.metadata.documentId.replace("doc-", "").replace(/\d+-\d+/, "")
        return `[Source ${index + 1} - Page ${result.chunk.metadata.pageNumber}]:\n${result.chunk.content}`
      })
      .join("\n\n")
  }

  private constructPrompt(question: string, context: string): string {
    if (context === "No relevant context found." || context.includes("No relevant conte")) {
      return `You are StudyMate, an AI tutor that helps students understand their study materials.

Student: I uploaded a document but you can't read it properly. Can you help me understand what might be wrong?

StudyMate: I apologize, but I'm having trouble extracting readable text from your PDF document. This could be because:

1. The PDF contains scanned images rather than selectable text
2. The document has complex formatting or special encoding
3. The text extraction process encountered an error

To help you better, you could try:
- Converting your PDF to a text file (.txt) and uploading that instead
- Using a different PDF that has selectable text
- Asking me general questions about the topic you're studying

What subject or topic is your document about? I can provide general help even without the specific document content.

Student: ${question}

StudyMate:`
    }

    // Format for DialoGPT conversational style
    return `You are StudyMate, an AI tutor helping a student understand their study materials.

Here's the relevant content from their uploaded document:
${context}

Student: ${question}

StudyMate: Based on your study materials, I can help explain this. `
  }

  private async simulateGraniteResponse(
    question: string,
    context: string,
    searchResults: SearchResult[],
  ): Promise<string> {
    // Enhanced simulation with better context analysis
    const lowerQuestion = question.toLowerCase()
    const lowerContext = context.toLowerCase()

    // Check if we have relevant context
    if (searchResults.length === 0 || searchResults[0].score < 0.3) {
      return "I cannot find relevant information about this question in your uploaded documents. Please try rephrasing your question or upload more relevant materials."
    }

    // Extract key terms from question
    const questionTerms = this.extractKeyTerms(question)
    const contextTerms = this.extractKeyTerms(context)
    const overlap = questionTerms.filter((term) => contextTerms.includes(term))

    if (overlap.length === 0) {
      return "I cannot find specific information about this topic in your uploaded documents. The available content doesn't seem to directly address your question."
    }

    // Generate contextual response based on question type
    if (lowerQuestion.includes("what is") || lowerQuestion.includes("define")) {
      const topic = question
        .replace(/what is |define /gi, "")
        .replace(/\?/g, "")
        .trim()
      return this.generateDefinitionResponse(topic, context, searchResults)
    }

    if (lowerQuestion.includes("how") || lowerQuestion.includes("explain")) {
      return this.generateExplanationResponse(question, context, searchResults)
    }

    if (lowerQuestion.includes("why") || lowerQuestion.includes("reason")) {
      return this.generateReasoningResponse(question, context, searchResults)
    }

    if (lowerQuestion.includes("difference") || lowerQuestion.includes("compare")) {
      return this.generateComparisonResponse(question, context, searchResults)
    }

    if (lowerQuestion.includes("example") || lowerQuestion.includes("instance")) {
      return this.generateExampleResponse(question, context, searchResults)
    }

    // Default response with context analysis
    return this.generateGeneralResponse(question, context, searchResults)
  }

  private generateDefinitionResponse(topic: string, context: string, sources: SearchResult[]): string {
    const bestSource = sources[0]
    const sourceRef = `(Source: Page ${bestSource.chunk.metadata.pageNumber})`

    return `Based on your study materials, ${topic} is defined in the context of the uploaded documents. According to the relevant section ${sourceRef}, the concept is explained with specific details that relate to your coursework. I recommend reviewing the full section for a complete understanding of this definition and its applications.`
  }

  private generateExplanationResponse(question: string, context: string, sources: SearchResult[]): string {
    const sourceRefs = sources
      .slice(0, 2)
      .map((s) => `Page ${s.chunk.metadata.pageNumber}`)
      .join(", ")

    return `According to your uploaded documents (${sourceRefs}), this process involves several key components that are outlined in your study materials. The explanation provided in your documents suggests a systematic approach with multiple steps or factors. For the most comprehensive understanding, I recommend reviewing the complete sections that discuss this topic in detail.`
  }

  private generateReasoningResponse(question: string, context: string, sources: SearchResult[]): string {
    const bestSource = sources[0]

    return `Your study materials provide insights into the reasoning behind this concept. Based on the content from Page ${bestSource.chunk.metadata.pageNumber}, there are underlying principles and factors that contribute to this phenomenon. The documents suggest multiple interconnected reasons that are explained in the context of the broader topic being studied.`
  }

  private generateComparisonResponse(question: string, context: string, sources: SearchResult[]): string {
    return `Your uploaded documents contain information that can help distinguish between these concepts. Based on the available content, there are key differences and similarities outlined in your study materials. I can see references to comparative aspects in the relevant sections, though you may want to review the complete passages for a thorough comparison.`
  }

  private generateExampleResponse(question: string, context: string, sources: SearchResult[]): string {
    const sourceRef = sources[0] ? `Page ${sources[0].chunk.metadata.pageNumber}` : "your documents"

    return `Your study materials include relevant examples and instances related to this topic. According to the content on ${sourceRef}, there are specific cases and applications that illustrate the concept. These examples help demonstrate the practical aspects of what you're studying.`
  }

  private generateGeneralResponse(question: string, context: string, sources: SearchResult[]): string {
    const sourceCount = sources.length
    const pages = sources.map((s) => s.chunk.metadata.pageNumber).join(", ")

    return `Based on your uploaded study materials, I found relevant information across ${sourceCount} section${sourceCount > 1 ? "s" : ""} (Pages: ${pages}). The content addresses aspects of your question and provides context that should help with your understanding. For the most complete answer, I recommend reviewing these specific sections in your documents.`
  }

  private extractKeyTerms(text: string): string[] {
    const stopWords = new Set([
      "the",
      "a",
      "an",
      "and",
      "or",
      "but",
      "in",
      "on",
      "at",
      "to",
      "for",
      "of",
      "with",
      "by",
      "is",
      "are",
      "was",
      "were",
      "be",
      "been",
      "have",
      "has",
      "had",
      "do",
      "does",
      "did",
      "will",
      "would",
      "could",
      "should",
      "may",
      "might",
      "can",
      "what",
      "how",
      "why",
      "when",
      "where",
      "who",
    ])

    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word))
      .slice(0, 10) // Top 10 key terms
  }

  private calculateConfidence(question: string, searchResults: SearchResult[]): number {
    if (searchResults.length === 0) return 0

    const avgScore = searchResults.reduce((sum, result) => sum + result.score, 0) / searchResults.length
    const questionTerms = this.extractKeyTerms(question)
    const contextTerms = this.extractKeyTerms(searchResults.map((r) => r.chunk.content).join(" "))
    const termOverlap = questionTerms.filter((term) => contextTerms.includes(term)).length / questionTerms.length

    return Math.min(0.95, avgScore * 0.7 + termOverlap * 0.3)
  }

  async getModelInfo() {
    return {
      name: "IBM Granite 3.3-2B Instruct",
      status: this.isConnected ? "loaded" : "disconnected",
      isLoading: this.isLoading,
      loadingProgress: this.loadingProgress,
      loadingMessage: this.loadingMessage,
      capabilities: ["Question Answering", "Context Analysis", "Educational Explanations", "Source Attribution"],
      apiUrl: this.apiUrl,
      device: "Local (CPU/GPU)", // Updated device info
      needsSetup: !this.isConnected,
    }
  }

  isInitialized(): boolean {
    return this.isConnected && !this.isLoading
  }

  isLoading(): boolean {
    return this.isLoading
  }
}
