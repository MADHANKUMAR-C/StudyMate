"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { VectorStore } from "@/lib/vector-store"
import type { SearchResult } from "@/lib/types"
import { Search, FileText, Zap } from "lucide-react"

interface SearchInterfaceProps {
  vectorStore: VectorStore
}

export function SearchInterface({ vectorStore }: SearchInterfaceProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchTime, setSearchTime] = useState<number | null>(null)

  const handleSearch = async () => {
    if (!query.trim()) return

    setIsSearching(true)
    const startTime = performance.now()

    try {
      const searchResults = await vectorStore.search(query, 5, {
        minScore: 0.1,
        diversityBoost: true,
      })

      const endTime = performance.now()
      setSearchTime(endTime - startTime)
      setResults(searchResults)
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const stats = vectorStore.getStats()

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <Card>
        <CardHeader>
          <CardTitle className="font-heading flex items-center gap-2">
            <Search className="h-5 w-5" />
            Semantic Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Ask a question about your documents..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1"
            />
            <Button onClick={handleSearch} disabled={isSearching || !query.trim()}>
              {isSearching ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
            <span>{stats.totalChunks} chunks indexed</span>
            <span>•</span>
            <span>{stats.documentsCount} documents</span>
            {searchTime && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Zap className="h-3 w-3" />
                  {searchTime.toFixed(1)}ms
                </span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-heading">Search Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div key={result.chunk.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-accent" />
                      <span className="text-sm font-medium">Chunk {result.chunk.metadata.chunkIndex + 1}</span>
                      <Badge variant="secondary" className="text-xs">
                        Score: {(result.score * 100).toFixed(1)}%
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">Page {result.chunk.metadata.pageNumber}</span>
                  </div>

                  <div className="p-3 bg-muted rounded-lg">
                    <p className="text-sm leading-relaxed">
                      {result.chunk.content.substring(0, 300)}
                      {result.chunk.content.length > 300 && "..."}
                    </p>
                  </div>

                  {index < results.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* No Results */}
      {query && results.length === 0 && !isSearching && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">No relevant content found for "{query}"</p>
            <p className="text-sm text-muted-foreground mt-2">Try different keywords or upload more documents</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
