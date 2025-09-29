import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Navigation } from "@/components/navigation"
import { BookOpen, Upload, MessageSquare, Brain, Zap, Shield } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="ml-0 md:ml-64 min-h-screen">
        {/* Hero Section */}
        <section className="px-6 py-12 md:py-20">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-heading font-bold text-balance">
                Turn Your PDFs Into a <span className="text-accent">Smart Tutor</span>
              </h1>
              <p className="text-xl text-muted-foreground text-pretty max-w-2xl mx-auto">
                StudyMate uses advanced AI to help you understand your study materials. Upload your PDFs and ask
                questions to get instant, contextual answers.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-lg px-8">
                <Link href="/upload">
                  <Upload className="mr-2 h-5 w-5" />
                  Upload Your PDFs
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 bg-transparent">
                <Link href="/help">Learn More</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-6 py-16 bg-muted/30">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-heading font-bold text-center mb-12">How StudyMate Works</h2>

            <div className="grid md:grid-cols-3 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle className="font-heading flex items-center gap-2">
                    <Upload className="h-6 w-6 text-accent" />
                    Upload Documents
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Drag and drop your PDF study materials. We'll process and index them for intelligent search and
                    question answering.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-heading flex items-center gap-2">
                    <MessageSquare className="h-6 w-6 text-accent" />
                    Ask Questions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Type your questions in natural language. Our AI will find relevant information and provide clear,
                    educational answers.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-heading flex items-center gap-2">
                    <Brain className="h-6 w-6 text-accent" />
                    Get Smart Answers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Receive contextual answers with source references. Track your study session and export Q&A
                    transcripts for review.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Technology Section */}
        <section className="px-6 py-16">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-3xl font-heading font-bold">Powered by Advanced AI</h2>

            <div className="grid sm:grid-cols-3 gap-6">
              <div className="flex flex-col items-center space-y-2">
                <div className="p-3 rounded-full bg-accent/10">
                  <Brain className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-heading font-semibold">IBM Granite LLM</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Advanced language model for intelligent question answering
                </p>
              </div>

              <div className="flex flex-col items-center space-y-2">
                <div className="p-3 rounded-full bg-accent/10">
                  <Zap className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-heading font-semibold">Semantic Search</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Vector embeddings for finding relevant content quickly
                </p>
              </div>

              <div className="flex flex-col items-center space-y-2">
                <div className="p-3 rounded-full bg-accent/10">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <h3 className="font-heading font-semibold">Privacy First</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Your documents stay secure and private on your device
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-6 py-16 bg-accent/5">
          <div className="max-w-2xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-heading font-bold">Ready to Transform Your Study Experience?</h2>
            <p className="text-lg text-muted-foreground">
              Join students who are already using AI to study smarter, not harder.
            </p>
            <Button asChild size="lg" className="text-lg px-8">
              <Link href="/upload">
                <BookOpen className="mr-2 h-5 w-5" />
                Get Started Now
              </Link>
            </Button>
          </div>
        </section>
      </main>
    </div>
  )
}
