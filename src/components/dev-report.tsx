"use client";

import { useEffect, useState } from "react";
import { getSmartRoadmap } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Sparkles, Rocket, Target } from "lucide-react";
import { DevSmartReportRenderer } from "./dev-report-view";
import { SmartRoadmapRenderer } from "./smart-roadmap-display";

interface DevReportProps {
  report: string;
  repoUrl: string;
  timePeriod: string;
  showRoadmap?: boolean;
}

export function DevReport({ report, repoUrl, timePeriod, showRoadmap = false }: DevReportProps) {
  const [roadmap, setRoadmap] = useState<string | null>(null);
  const [loadingRoadmap, setLoadingRoadmap] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Only fetch roadmap if we're showing it
    if (!showRoadmap) {
      setLoadingRoadmap(false);
      return;
    }

    async function fetchRoadmap() {
      setLoadingRoadmap(true);
      try {
        const result = await getSmartRoadmap(repoUrl, timePeriod);
        if (result.error) {
          console.warn("Roadmap not available:", result.error);
        } else {
          setRoadmap(result.data);
        }
      } catch (e) {
        const errorMessage = e instanceof Error ? e.message : "Failed to fetch roadmap";
        console.warn("Failed to fetch roadmap:", errorMessage);
      } finally {
        setLoadingRoadmap(false);
      }
    }

    fetchRoadmap();
  }, [repoUrl, timePeriod, showRoadmap, toast]);

  // Gil Huybrecht: Roadmap gets its own dedicated, beautiful space
  if (showRoadmap) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-700">
        {/* Jony Ive: Hero header for roadmap */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-purple-500/5 to-blue-500/5 blur-3xl -z-10" />
          <Card className="border-2 shadow-strong overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5" />
            <CardHeader className="relative space-y-4 pb-6">
              <div className="flex items-start gap-4">
                {/* Animated rocket icon */}
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/30 blur-xl rounded-full animate-pulse-slow" />
                  <div className="relative p-4 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 border-2 border-primary/20 shadow-soft">
                    <Rocket className="h-8 w-8 text-primary animate-float" />
                  </div>
                </div>
                
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <CardTitle className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-purple-600 bg-clip-text text-transparent">
                      Your Learning Roadmap
                    </CardTitle>
                    <Sparkles className="h-6 w-6 text-primary animate-pulse-slow" />
                  </div>
                  <CardDescription className="text-base leading-relaxed">
                    A personalized growth path generated from your codebase analysis.
                    <span className="block mt-2 text-foreground/70">
                      <strong className="text-primary">No input required</strong> — AI-powered insights tailored just for you.
                    </span>
                  </CardDescription>
                </div>
              </div>

              {/* Progress indicator */}
              {loadingRoadmap && (
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-primary/5 border border-primary/20">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Crafting your personalized roadmap...</p>
                    <p className="text-xs text-muted-foreground">Analyzing patterns, identifying opportunities</p>
                  </div>
                </div>
              )}
            </CardHeader>
          </Card>
        </div>

        {/* Roadmap content */}
        {loadingRoadmap ? (
          <Card className="border-2 shadow-soft">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center gap-6 text-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
                  <Loader2 className="relative h-16 w-16 animate-spin text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">AI is analyzing your journey...</h3>
                  <p className="text-muted-foreground max-w-md">
                    Mapping your skills, identifying growth opportunities, and creating a personalized path forward.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : roadmap ? (
          <Card className="border-2 shadow-soft">
            <CardContent className="p-6 sm:p-8">
              <SmartRoadmapRenderer content={roadmap} />
            </CardContent>
          </Card>
        ) : (
          <Card className="border-2 border-dashed shadow-soft">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center gap-6 text-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-muted blur-2xl rounded-full opacity-50" />
                  <div className="relative p-6 rounded-3xl bg-muted/30 border-2 border-border/50">
                    <Target className="h-16 w-16 text-muted-foreground/50" />
                  </div>
                </div>
                <div className="space-y-3 max-w-md">
                  <h3 className="text-2xl font-bold text-muted-foreground">Roadmap Not Available</h3>
                  <p className="text-muted-foreground">
                    This analysis was created before the roadmap feature was added.
                  </p>
                  <p className="text-sm text-muted-foreground/80">
                    Try re-analyzing to generate your personalized learning path! 🚀
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Gil Huybrecht: Dev report is now focused, clean, scannable
  return (
    <Card className="border-2 shadow-soft">
      <CardHeader className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <CardTitle className="text-2xl sm:text-3xl">Developer Analysis</CardTitle>
        </div>
        <CardDescription className="text-base leading-relaxed">
          AI-generated insights into skills, patterns, and technical strengths based on the codebase.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DevSmartReportRenderer content={report} />
      </CardContent>
    </Card>
  );
}
