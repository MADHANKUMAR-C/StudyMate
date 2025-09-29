import type { QASession, QAPair } from "./types"

export class SessionManager {
  private static instance: SessionManager
  private readonly STORAGE_KEY = "studymate-sessions"

  static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager()
    }
    return SessionManager.instance
  }

  async createSession(): Promise<QASession> {
    const session: QASession = {
      id: `session-${Date.now()}`,
      createdAt: new Date(),
      questions: [],
    }

    await this.saveSession(session)
    return session
  }

  async saveSession(session: QASession): Promise<void> {
    try {
      const sessions = await this.getAllSessions()
      const existingIndex = sessions.findIndex((s) => s.id === session.id)

      if (existingIndex >= 0) {
        sessions[existingIndex] = session
      } else {
        sessions.push(session)
      }

      // Keep only the last 50 sessions to prevent storage overflow
      const limitedSessions = sessions.slice(-50)

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(limitedSessions))
    } catch (error) {
      console.error("Failed to save session:", error)
      throw new Error("Failed to save session")
    }
  }

  async getAllSessions(): Promise<QASession[]> {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      if (!stored) return []

      const sessions = JSON.parse(stored)
      return sessions.map((session: any) => ({
        ...session,
        createdAt: new Date(session.createdAt),
        questions: session.questions.map((qa: any) => ({
          ...qa,
          timestamp: new Date(qa.timestamp),
        })),
      }))
    } catch (error) {
      console.error("Failed to load sessions:", error)
      return []
    }
  }

  async getSession(sessionId: string): Promise<QASession | null> {
    const sessions = await this.getAllSessions()
    return sessions.find((s) => s.id === sessionId) || null
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      const sessions = await this.getAllSessions()
      const filtered = sessions.filter((s) => s.id !== sessionId)
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered))
    } catch (error) {
      console.error("Failed to delete session:", error)
      throw new Error("Failed to delete session")
    }
  }

  async clearAllSessions(): Promise<void> {
    try {
      localStorage.removeItem(this.STORAGE_KEY)
    } catch (error) {
      console.error("Failed to clear sessions:", error)
      throw new Error("Failed to clear sessions")
    }
  }

  async addQuestionToSession(sessionId: string, qaPair: QAPair): Promise<void> {
    const session = await this.getSession(sessionId)
    if (!session) {
      throw new Error("Session not found")
    }

    session.questions.push(qaPair)
    await this.saveSession(session)
  }

  static exportSessionTranscript(session: QASession): string {
    const header = `StudyMate Q&A Session Transcript
Session ID: ${session.id}
Created: ${session.createdAt.toLocaleString()}
Questions: ${session.questions.length}

${"=".repeat(50)}

`

    const content = session.questions
      .map((qa, index) => {
        const sources = qa.sources.length > 0 ? `\nSources: ${qa.sources.length} reference(s)` : ""
        return `Q${index + 1}: ${qa.question}
Time: ${qa.timestamp.toLocaleString()}

A${index + 1}: ${qa.answer}${sources}

${"-".repeat(30)}

`
      })
      .join("")

    const footer = `End of Session
Generated: ${new Date().toLocaleString()}
StudyMate - AI-Powered PDF Q&A System`

    return header + content + footer
  }

  getStorageStats(): {
    totalSessions: number
    totalQuestions: number
    storageSize: number
  } {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY)
      const sessions = stored ? JSON.parse(stored) : []
      const totalQuestions = sessions.reduce((sum: number, session: any) => sum + session.questions.length, 0)

      return {
        totalSessions: sessions.length,
        totalQuestions,
        storageSize: stored ? stored.length : 0,
      }
    } catch (error) {
      return {
        totalSessions: 0,
        totalQuestions: 0,
        storageSize: 0,
      }
    }
  }
}
