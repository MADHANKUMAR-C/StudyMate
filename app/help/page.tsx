"use client"

import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { HelpCircle, Upload, MessageSquare, Brain, FileText, Zap, Shield, BookOpen, ArrowRight } from "lucide-react"

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="ml-0 md:ml-64 min-h-screen p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-heading font-bold flex items-center gap-2">
              <HelpCircle className="h-8 w-8" />
              Help & Guide
            </h1>
            <p className="text-muted-foreground">Learn how to get the most out of StudyMate</p>
          </div>

          {/* Quick Start */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Quick Start Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                    <Upload className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-heading font-semibold">1. Upload PDFs</h3>
                  <p className="text-sm text-muted-foreground">
                    Drag and drop your study materials. We support PDFs up to 10MB each.
                  </p>
                </div>

                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                    <MessageSquare className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-heading font-semibold">2. Ask Questions</h3>
                  <p className="text-sm text-muted-foreground">
                    Type your questions in natural language. Be specific for better results.
                  </p>
                </div>

                <div className="text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                    <Brain className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-heading font-semibold">3. Get Answers</h3>
                  <p className="text-sm text-muted-foreground">
                    Receive AI-powered answers with source references and confidence scores.
                  </p>
                </div>
              </div>

              <div className="mt-6 text-center">
                <Button asChild>
                  <Link href="/upload">
                    Get Started
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Key Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <Brain className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-heading font-semibold mb-2">IBM Granite AI Model</h3>
                    <p className="text-muted-foreground">
                      Powered by IBM's advanced Granite 3.3-2B language model for intelligent question answering and
                      educational explanations.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Zap className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-heading font-semibold mb-2">Semantic Search</h3>
                    <p className="text-muted-foreground">
                      Advanced vector embeddings find relevant content even when your question doesn't match exact
                      keywords in your documents.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <FileText className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-heading font-semibold mb-2">Source Attribution</h3>
                    <p className="text-muted-foreground">
                      Every answer includes references to the specific sections of your documents, with confidence
                      scores and page numbers.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Shield className="h-6 w-6 text-accent mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-heading font-semibold mb-2">Privacy First</h3>
                    <p className="text-muted-foreground">
                      Your documents are processed locally in your browser. No data is sent to external servers without
                      your consent.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Tips for Better Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Document Quality</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                    <li>• Use PDFs with selectable text (not scanned images)</li>
                    <li>• Upload multiple related documents for comprehensive coverage</li>
                    <li>• Academic papers, textbooks, and lecture notes work best</li>
                  </ul>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold mb-2">Question Techniques</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                    <li>• Be specific rather than asking broad questions</li>
                    <li>• Use natural language - ask as you would to a tutor</li>
                    <li>• Include context when asking about complex topics</li>
                    <li>• Try rephrasing if you don't get the expected answer</li>
                  </ul>
                </div>

                <Separator />

                <div>
                  <h3 className="font-semibold mb-2">Understanding Answers</h3>
                  <ul className="space-y-1 text-sm text-muted-foreground ml-4">
                    <li>• Check confidence scores - higher is more reliable</li>
                    <li>• Review source references to verify information</li>
                    <li>• Use session history to track your learning progress</li>
                    <li>• Export transcripts for offline review</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Technical Details */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading">Technical Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Supported Formats</h3>
                  <div className="space-y-2">
                    <Badge variant="outline">PDF Documents</Badge>
                    <p className="text-sm text-muted-foreground">
                      Maximum 5 files, 10MB each. Text-based PDFs work best.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">AI Technology</h3>
                  <div className="space-y-2">
                    <Badge variant="outline">IBM Granite 3.3-2B</Badge>
                    <p className="text-sm text-muted-foreground">
                      Advanced language model optimized for educational content and question answering.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Processing</h3>
                  <div className="space-y-2">
                    <Badge variant="outline">Client-Side</Badge>
                    <p className="text-sm text-muted-foreground">
                      All processing happens in your browser for maximum privacy and security.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-3">Storage</h3>
                  <div className="space-y-2">
                    <Badge variant="outline">Local Storage</Badge>
                    <p className="text-sm text-muted-foreground">
                      Session history is stored locally on your device and can be cleared anytime.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CTA */}
          <Card className="bg-accent/5">
            <CardContent className="text-center py-8">
              <BookOpen className="h-12 w-12 text-accent mx-auto mb-4" />
              <h2 className="text-2xl font-heading font-bold mb-2">Ready to Start Learning?</h2>
              <p className="text-muted-foreground mb-6">
                Upload your study materials and experience AI-powered learning.
              </p>
              <Button asChild size="lg">
                <Link href="/upload">
                  Upload Your First Document
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
