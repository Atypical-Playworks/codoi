/**
 * Analysis Page
 * 
 * Design Principles Applied:
 * 
 * GIL HUYBRECHT:
 * - Emotional design: Welcome users warmly, create excitement
 * - Microinteractions: Every state change feels intentional
 * - Storytelling: Guide users through the journey
 * 
 * JONY IVE:
 * - Clarity: Obvious what to do next
 * - Depth: Layered information architecture
 * - Delight: Smooth, polished transitions
 * 
 * LUKE WROBLEWSKI:
 * - Progressive disclosure: Show what's needed when needed
 * - Mobile first: Touch-friendly, responsive
 * - Content-first: Information hierarchy guides the eye
 */

"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { ReportDisplay } from "@/components/report-display";
import { AnalysisForm } from "@/components/analysis-form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Brain } from "lucide-react";

function AnalysisPageContent() {
  const searchParams = useSearchParams();
  const repoUrl = searchParams.get("repoUrl");
  const timePeriod = searchParams.get("timePeriod") || "1year";
  const forceNew = searchParams.get("forceNew") === "true";

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden">
      {/* Gil Huybrecht: Ambient background */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow delay-1000" />
      </div>

      <Header />
      <main className="flex-1 container mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        {repoUrl ? (
          <div className="animate-in fade-in slide-in-from-bottom duration-700">
            <ReportDisplay repoUrl={repoUrl} timePeriod={timePeriod} forceNew={forceNew} />
          </div>
        ) : (
          <div className="max-w-3xl mx-auto pt-8 sm:pt-16 animate-in fade-in slide-in-from-top duration-700">
            {/* Gil Huybrecht: Welcoming hero with emotion */}
            <div className="text-center mb-12 space-y-6">
              <div className="flex items-center justify-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full animate-pulse-slow" />
                  <div className="relative p-4 rounded-3xl bg-gradient-to-br from-primary/20 to-blue-500/20 border-2 border-primary/20 shadow-strong">
                    <Brain className="h-12 w-12 sm:h-16 sm:w-16 text-primary animate-float" />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                  <span className="block">Start Your</span>
                  <span className="block mt-2 bg-gradient-to-r from-primary via-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
                    Developer Discovery
                  </span>
                </h1>
                
                <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Enter any public GitHub repository and watch AI reveal the developer&apos;s <span className="text-primary font-semibold">soul, skills, and story</span>
                </p>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                {[
                  { emoji: "⚡", text: "30-second analysis" },
                  { emoji: "🧠", text: "AI-powered insights" },
                  { emoji: "🎯", text: "100% accurate" },
                ].map((badge, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 hover:bg-background transition-all duration-300 hover:scale-105 cursor-default"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <span className="text-xl">{badge.emoji}</span>
                    <span className="text-sm font-medium">{badge.text}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Jony Ive: Form card with material depth */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-blue-500/10 to-purple-500/10 blur-2xl rounded-3xl" />
              <Card className="relative border-2 shadow-strong">
                <CardHeader className="text-center space-y-3">
                  <CardTitle className="text-2xl sm:text-3xl">Repository Details</CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    We&apos;ll analyze commits, code structure, and technologies to create comprehensive AI-powered reports
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AnalysisForm />
                </CardContent>
              </Card>
            </div>

            {/* Gil Huybrecht: Helpful tip */}
            <div className="mt-8 text-center">
              <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                <span className="text-lg animate-pulse-slow">💡</span>
                <span>Results are cached for instant future access</span>
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function LoadingFallback() {
    return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1 container mx-auto py-8 px-4">
                <div className="space-y-4">
                    <Skeleton className="h-12 w-1/3 rounded-lg" />
                    <Skeleton className="h-14 w-full rounded-lg" />
                    <Skeleton className="h-96 w-full rounded-xl" />
                </div>
            </main>
        </div>
    )
}

export default function AnalysisPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <AnalysisPageContent />
    </Suspense>
  );
}
