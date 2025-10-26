/**
 * Analysis Progress Component
 * 
 * Design Principles Applied:
 * 
 * GIL HUYBRECHT:
 * - Storytelling: Each step tells part of the narrative
 * - Emotional engagement: Progress feels exciting, not boring
 * - Microinteractions: Every state change delights
 * 
 * JONY IVE:
 * - Clarity through motion: Animations reveal function
 * - Material honesty: Real progress, not fake spinners
 * - Attention to detail: Polished transitions, perfect timing
 * 
 * LUKE WROBLEWSKI:
 * - Visibility of system status: Always know what's happening
 * - Progressive disclosure: Right info at right time
 * - Mobile-first: Touch-friendly, responsive layout
 */

"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Loader2, AlertCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalysisStep {
  id: string;
  label: string;
  description: string;
  estimatedTime: number; // in seconds
}

const ANALYSIS_STEPS: AnalysisStep[] = [
  {
    id: "fetch",
    label: "Fetching Repository",
    description: "Connecting to GitHub and retrieving repository data",
    estimatedTime: 5,
  },
  {
    id: "commits",
    label: "Analyzing Commits",
    description: "Processing commit history and patterns",
    estimatedTime: 10,
  },
  {
    id: "structure",
    label: "Examining Project Structure",
    description: "Mapping directories, files, and architecture",
    estimatedTime: 8,
  },
  {
    id: "tech",
    label: "Detecting Technologies",
    description: "Identifying tech stack and dependencies",
    estimatedTime: 7,
  },
  {
    id: "ai",
    label: "AI Analysis",
    description: "Generating insights and recommendations",
    estimatedTime: 15,
  },
  {
    id: "roadmap",
    label: "Creating Roadmap",
    description: "Building personalized learning path",
    estimatedTime: 10,
  },
];

type StepStatus = "pending" | "in-progress" | "completed" | "error";

interface AnalysisProgressProps {
  repoUrl: string;
  analysisId?: string; // NEW: Accept analysisId for direct polling
  onComplete?: () => void;
  onError?: (error: string) => void;
}

export function AnalysisProgress({ repoUrl, analysisId, onComplete, onError }: AnalysisProgressProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepStatuses, setStepStatuses] = useState<Record<string, StepStatus>>(
    Object.fromEntries(ANALYSIS_STEPS.map((step) => [step.id, "pending"]))
  );
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPolling, setIsPolling] = useState(true);

  // Calculate total estimated time
  const totalEstimatedTime = ANALYSIS_STEPS.reduce((sum, step) => sum + step.estimatedTime, 0);
  
  // Calculate progress percentage
  const completedSteps = Object.values(stepStatuses).filter((status) => status === "completed").length;
  const progress = (completedSteps / ANALYSIS_STEPS.length) * 100;

  // Poll for real progress from backend
  useEffect(() => {
    // Uncle Bob: "Guard clauses make code clearer"
    if (!analysisId || !isPolling) {
      console.log("[ANALYSIS-PROGRESS] Polling stopped or not started", { analysisId, isPolling });
      return;
    }

    console.log("[ANALYSIS-PROGRESS] Starting polling", { analysisId });

    const pollProgress = async () => {
      try {
        const { getAnalysisStatus } = await import("@/lib/actions");
        const status = await getAnalysisStatus(analysisId);

        if (status.error) {
          console.error("[ANALYSIS-PROGRESS] Error polling status:", status.error);
          onError?.(status.error);
          setIsPolling(false);
          return;
        }

        // Update step statuses based on backend data
        if (status.currentStep) {
          const currentIndex = ANALYSIS_STEPS.findIndex(s => s.id === status.currentStep);
          if (currentIndex !== -1) {
            setCurrentStepIndex(currentIndex);
            
            // Mark all completed steps
            const newStatuses = { ...stepStatuses };
            (status.completedSteps || []).forEach((step: string) => {
              newStatuses[step] = "completed";
            });
            
            // Mark current step as in-progress
            newStatuses[status.currentStep] = "in-progress";
            
            // Keep pending steps as pending
            ANALYSIS_STEPS.forEach((step, idx) => {
              if (idx > currentIndex && !newStatuses[step.id]) {
                newStatuses[step.id] = "pending";
              }
            });
            
            setStepStatuses(newStatuses);
          }
        }

        // Check if completed
        if (status.status === 'completed') {
          console.log("[ANALYSIS-PROGRESS] Analysis completed! Stopping polling.");
          
          // CRITICAL: Stop polling FIRST to prevent race conditions
          setIsPolling(false);
          
          // Mark all as completed
          const allCompleted = Object.fromEntries(
            ANALYSIS_STEPS.map((step) => [step.id, "completed" as StepStatus])
          );
          setStepStatuses(allCompleted);
          
          // Wait a moment to show 100% before calling onComplete
          setTimeout(() => {
            console.log("[ANALYSIS-PROGRESS] Calling onComplete callback");
            onComplete?.();
          }, 1500);
          
          return; // Exit early to prevent further processing
        } else if (status.status === 'failed') {
          console.error("[ANALYSIS-PROGRESS] Analysis failed:", status.errorMessage);
          setIsPolling(false);
          onError?.(status.errorMessage || "Analysis failed");
          
          return; // Exit early
        }
      } catch (error) {
        console.error("[ANALYSIS-PROGRESS] Error in polling:", error);
      }
    };

    // Poll immediately
    pollProgress();

    // Then poll every 2 seconds
    const interval = setInterval(pollProgress, 2000);

    return () => {
      console.log("[ANALYSIS-PROGRESS] Cleanup: clearing interval");
      clearInterval(interval);
    };
  }, [analysisId, isPolling]); // Uncle Bob: "Remove unnecessary dependencies that cause re-renders"

  useEffect(() => {
    // Timer for elapsed time
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // No need for the old simulation - real polling handles everything!

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom duration-700">
      {/* Gil Huybrecht: Cinematic header with personality */}
      <Card className="border-2 shadow-strong overflow-hidden relative">
        {/* Jony Ive: Ambient animated background */}
        <div className="absolute inset-0 opacity-30 pointer-events-none overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse-slow delay-1000" />
        </div>

        <CardHeader className="relative space-y-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            {/* Left: Title and URL */}
            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/30 blur-lg rounded-full animate-pulse" />
                  <Loader2 className="relative h-8 w-8 text-primary animate-spin" />
                </div>
                <CardTitle className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
                  Analyzing Your Code
                </CardTitle>
              </div>
              <CardDescription className="break-all text-base font-mono bg-muted/50 px-4 py-2 rounded-lg border border-border/50">
                {repoUrl}
              </CardDescription>
            </div>
            
            {/* Right: Timer with glow effect */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-blue-500/20 to-purple-500/20 blur-xl rounded-2xl" />
              <div className="relative flex items-center gap-4 px-6 py-4 rounded-2xl bg-card/80 backdrop-blur-sm border-2 border-primary/20 shadow-soft">
                <Clock className="w-6 h-6 text-primary animate-pulse-slow" />
                <div className="text-right">
                  <div className="font-mono text-2xl font-bold text-primary tabular-nums">
                    {formatTime(elapsedTime)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    of ~{formatTime(totalEstimatedTime)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="relative space-y-8 pb-8">
          {/* Gil Huybrecht: Overall progress with celebratory feel */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">Overall Progress</span>
              <span className="text-3xl font-bold bg-gradient-to-r from-primary via-blue-600 to-purple-600 bg-clip-text text-transparent tabular-nums">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="relative">
              {/* Glow effect for progress bar */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-blue-500 to-purple-500 blur-md opacity-50 rounded-full" />
              <Progress value={progress} className="relative h-4 shadow-lg" />
            </div>
          </div>

          {/* Jony Ive: Step-by-step with material depth */}
          <div className="space-y-3">
            {ANALYSIS_STEPS.map((step, index) => {
              const status = stepStatuses[step.id];
              const isActive = index === currentStepIndex;
              
              return (
                <div
                  key={step.id}
                  className={cn(
                    "relative group/step flex items-start gap-4 p-5 rounded-2xl transition-all duration-500",
                    "border-2",
                    isActive && "bg-primary/5 border-primary/30 shadow-lg scale-[1.02]",
                    status === "completed" && "bg-muted/30 border-border/30 opacity-70",
                    status === "pending" && "bg-background/50 border-border/20 opacity-50",
                    "animate-in fade-in slide-in-from-left duration-500",
                  )}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  {/* Gil Huybrecht: Glow effects on active step */}
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-blue-500/10 to-purple-500/10 rounded-2xl blur-xl" />
                  )}

                  {/* Icon with personality */}
                  <div className="relative flex-shrink-0 mt-1">
                    {status === "completed" && (
                      <div className="relative">
                        <div className="absolute inset-0 bg-green-500/30 blur-lg rounded-full animate-pulse-slow" />
                        <div className="relative p-2 rounded-xl bg-gradient-to-br from-green-100 to-green-50 dark:from-green-900/30 dark:to-green-900/20 border-2 border-green-300 dark:border-green-700">
                          <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" />
                        </div>
                      </div>
                    )}
                    {status === "in-progress" && (
                      <div className="relative">
                        <div className="absolute inset-0 bg-primary/30 blur-lg rounded-full" />
                        <div className="relative p-2 rounded-xl bg-gradient-to-br from-primary/20 to-blue-500/20 border-2 border-primary/30">
                          <Loader2 className="h-5 w-5 text-primary animate-spin" />
                        </div>
                      </div>
                    )}
                    {status === "pending" && (
                      <div className="p-2 rounded-xl bg-muted/50 border-2 border-border/30">
                        <Circle className="h-5 w-5 text-muted-foreground/40" />
                      </div>
                    )}
                    {status === "error" && (
                      <div className="relative">
                        <div className="absolute inset-0 bg-destructive/30 blur-lg rounded-full" />
                        <div className="relative p-2 rounded-xl bg-destructive/20 border-2 border-destructive">
                          <AlertCircle className="h-5 w-5 text-destructive" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Step content */}
                  <div className="relative flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <h4
                        className={cn(
                          "font-semibold text-base transition-all duration-300",
                          status === "completed" && "line-through text-muted-foreground",
                          status === "in-progress" && "text-primary font-bold text-lg"
                        )}
                      >
                        {step.label}
                      </h4>
                      
                      {/* Status badges */}
                      {status === "in-progress" && (
                        <span className="flex items-center gap-2 text-xs font-bold text-primary bg-primary/10 px-3 py-1.5 rounded-full border-2 border-primary/20 animate-pulse-slow">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          Processing
                        </span>
                      )}
                      {status === "completed" && (
                        <span className="text-xs font-medium text-green-600 dark:text-green-500 bg-green-100 dark:bg-green-900/20 px-3 py-1 rounded-full border border-green-300 dark:border-green-700">
                          ✓ Done
                        </span>
                      )}
                      {status === "pending" && (
                        <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-border/30">
                          ~{step.estimatedTime}s
                        </span>
                      )}
                    </div>
                    
                    <p
                      className={cn(
                        "text-sm transition-all duration-300",
                        status === "in-progress" && "text-foreground font-medium",
                        status !== "in-progress" && "text-muted-foreground"
                      )}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gil Huybrecht: Helpful tip with personality */}
          <div className="relative group/tip">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-blue-500/5 to-purple-500/5 rounded-2xl blur-xl opacity-0 group-hover/tip:opacity-100 transition-opacity duration-500" />
            <div className="relative flex items-start gap-4 p-5 rounded-2xl bg-muted/30 border-2 border-border/50 hover:border-primary/30 transition-all duration-300">
              <div className="text-3xl animate-float">💡</div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  One-time magic, infinite replays
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  This analysis is cached for instant future access. Your insights will load in milliseconds next time! 🚀
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
