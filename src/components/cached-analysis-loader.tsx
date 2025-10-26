/**
 * Cached Analysis Loader Component
 * 
 * Design Principles Applied:
 * 
 * DON NORMAN (Critical feedback):
 * - "The user MUST know when they're getting cached data vs new analysis"
 * - System visibility: Clear indication of cache hit
 * - Feedback: Immediate communication of what's happening
 * 
 * DIETER RAMS:
 * - Honest: Tell the truth about cached vs fresh data
 * - Understandable: Clear, simple message
 * 
 * ETHAN MARCOTTE:
 * - Progressive: Fast load for cached, informative for new
 */

"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Database, Sparkles } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";

interface CachedAnalysisLoaderProps {
  repoUrl: string;
  isCached?: boolean;
}

export function CachedAnalysisLoader({ repoUrl, isCached = false }: CachedAnalysisLoaderProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Fast progress animation for cached results
    const duration = isCached ? 1000 : 2000; // Faster for cached
    const steps = 20;
    const increment = 100 / steps;
    const interval = duration / steps;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [isCached]);

  return (
    <Card className="w-full max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {isCached ? (
                <>
                  <Database className="h-5 w-5 text-green-600 dark:text-green-500" />
                  <CardTitle className="text-xl">Loading Cached Analysis</CardTitle>
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">Fetching Analysis</CardTitle>
                </>
              )}
            </div>
            <CardDescription className="break-all">{repoUrl}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Don Norman: Clear system status */}
        {isCached ? (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800">
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-green-900 dark:text-green-100">
                Previous Analysis Found
              </p>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                This repository was analyzed recently. Loading cached results for instant access.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800">
            <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-blue-900 dark:text-blue-100">
                Retrieving Analysis Data
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                Loading your repository analysis results...
              </p>
            </div>
          </div>
        )}

        {/* Dieter Rams: Simple, honest progress indicator */}
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-xs text-center text-muted-foreground">
            {isCached ? "⚡ Cached results load instantly" : "Loading..."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
