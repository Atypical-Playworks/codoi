/**
 * Re-analyze Action Component
 * 
 * Design Principles Applied:
 * 
 * GIL HUYBRECHT:
 * - Emotional design: Button feels alive with microinteractions
 * - Delight through motion: Hover, focus, click states create joy
 * - Friction removal: Confirmation is clear but not annoying
 * 
 * JONY IVE:
 * - Functional beauty: Every animation serves a purpose
 * - Material depth: Layered glow effects create dimension
 * - Clarity: State changes are immediately obvious
 * 
 * DON NORMAN:
 * - Feedback loops: Every action has visual/haptic response
 * - Confirmation: Prevents accidental data loss
 * - Visibility: Current state always clear
 */

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { RefreshCcw, Loader2, Clock } from "lucide-react";

interface ReAnalyzeButtonProps {
  repoUrl: string;
  timePeriod: string;
  lastAnalysisTimestamp?: string | null;
}

// Uncle Bob: "Magic numbers are evil - use named constants"
const COOLDOWN_MINUTES = 5; // 5 minutes cooldown
const COOLDOWN_MS = COOLDOWN_MINUTES * 60 * 1000;

export function ReAnalyzeButton({ repoUrl, timePeriod, lastAnalysisTimestamp }: ReAnalyzeButtonProps) {
  const [isReanalyzing, setIsReanalyzing] = useState(false);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [canReanalyze, setCanReanalyze] = useState(true);

  // Uncle Bob: "Calculate cooldown status on mount and when timestamp changes"
  useEffect(() => {
    if (!lastAnalysisTimestamp) {
      setCanReanalyze(true);
      setCooldownRemaining(0);
      return;
    }

    const checkCooldown = () => {
      const lastAnalysis = new Date(lastAnalysisTimestamp).getTime();
      const now = Date.now();
      const elapsed = now - lastAnalysis;
      const remaining = COOLDOWN_MS - elapsed;

      if (remaining <= 0) {
        setCanReanalyze(true);
        setCooldownRemaining(0);
      } else {
        setCanReanalyze(false);
        setCooldownRemaining(remaining);
      }
    };

    // Check immediately
    checkCooldown();

    // Update every second during cooldown
    const interval = setInterval(checkCooldown, 1000);

    return () => clearInterval(interval);
  }, [lastAnalysisTimestamp]);

  // Uncle Bob: "Extract method - separate formatting logic"
  const formatTimeRemaining = (ms: number): string => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  const handleReanalyze = async () => {
    setIsReanalyzing(true);
    
    try {
      // Robert C. Martin: Use URL params to force new analysis
      // Luke Wroblewski: Generate fresh timestamp on EACH click
      const params = new URLSearchParams({
        repoUrl,
        timePeriod,
        forceNew: "true", // Signal to ignore cache
        timestamp: Date.now().toString(), // Fresh timestamp every time
      });
      
      // Jony Ive: Full page reload ensures clean state
      // This is more reliable than router.replace + router.refresh
      window.location.href = `/analysis?${params.toString()}`;
      
      // Don Norman: Button stays disabled during page reload
      // User sees continuous feedback until new page loads
    } catch (error) {
      console.error("Re-analysis navigation error:", error);
      setIsReanalyzing(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {/* Gil Huybrecht: Microinteraction delight */}
        <Button
          variant="outline"
          size="sm"
          disabled={isReanalyzing || !canReanalyze}
          className="
            gap-2 group/refresh
            relative overflow-hidden
            border-2 transition-all duration-300
            hover:border-primary/50 hover:bg-primary/5
            hover:scale-105 hover:shadow-lg
            disabled:scale-100 disabled:hover:border-border
            touch-target
          "
        >
          {/* Jony Ive: Subtle glow on hover */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/10 to-primary/0 opacity-0 group-hover/refresh:opacity-100 transition-opacity duration-500" />
          
          <span className="relative flex items-center gap-2">
            {isReanalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="font-medium">Re-analyzing...</span>
              </>
            ) : !canReanalyze ? (
              <>
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium text-muted-foreground">
                  Wait {formatTimeRemaining(cooldownRemaining)}
                </span>
              </>
            ) : (
              <>
                <RefreshCcw className="h-4 w-4 transition-transform group-hover/refresh:rotate-180 duration-500" />
                <span className="font-medium">Re-analyze</span>
              </>
            )}
          </span>
        </Button>
      </AlertDialogTrigger>
      
      {/* Gil Huybrecht: Confirmation dialog with personality */}
      <AlertDialogContent className="max-w-lg border-2 shadow-strong">
        {/* Ambient glow - Jony Ive material depth */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-primary/5 rounded-lg" />
        
        <AlertDialogHeader className="relative space-y-4">
          {/* Animated icon - Gil Huybrecht emotional design */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full animate-pulse-slow" />
              <div className="relative p-3 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-50 dark:from-amber-900/30 dark:to-amber-900/20 border-2 border-amber-200 dark:border-amber-800">
                <RefreshCcw className="h-6 w-6 text-amber-600 dark:text-amber-500" />
              </div>
            </div>
            <AlertDialogTitle className="text-2xl">Fresh Analysis?</AlertDialogTitle>
          </div>
          
          <AlertDialogDescription asChild>
            <div className="space-y-4 text-base">
              {/* Primary message */}
              <p className="text-foreground/90 leading-relaxed">
                This will create a <strong className="text-primary">brand new analysis</strong> of your repository, 
                which takes approximately <strong className="font-semibold">30-60 seconds</strong>.
              </p>
              
              {/* Cooldown notice - Don Norman: Visibility of system constraints */}
              {!canReanalyze && cooldownRemaining > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-200 dark:border-amber-800">
                  <div className="flex items-start gap-3">
                    <Clock className="h-5 w-5 text-amber-600 dark:text-amber-500 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                        Cooldown Active
                      </p>
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        To prevent excessive API usage, please wait <strong>{formatTimeRemaining(cooldownRemaining)}</strong> before re-analyzing.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Secondary info - Luke Wroblewski progressive disclosure */}
              <div className="p-4 rounded-xl bg-muted/50 border border-border/50 space-y-2">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">When to use:</strong>
                </p>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Recent commits you want analyzed</li>
                  <li>Project structure has changed significantly</li>
                  <li>New technologies added to the stack</li>
                </ul>
              </div>

              {/* Cooldown policy */}
              <p className="text-xs text-muted-foreground italic">
                Re-analysis available every {COOLDOWN_MINUTES} minutes • Your current cached results will be replaced.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <AlertDialogFooter className="relative gap-3 sm:gap-3">
          {/* Gil Huybrecht: Clear hierarchy - cancel is subtle */}
          <AlertDialogCancel className="touch-target border-2 transition-all duration-300 hover:scale-105">
            Maybe Later
          </AlertDialogCancel>
          
          {/* Jony Ive: Primary action stands out */}
          <AlertDialogAction 
            onClick={handleReanalyze}
            disabled={!canReanalyze}
            className="
              relative overflow-hidden group/action
              touch-target
              transition-all duration-300
              hover:scale-105 hover:shadow-xl
              disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
            "
          >
            <div className="absolute inset-0 bg-gradient-to-r from-primary via-blue-600 to-purple-600 opacity-0 group-hover/action:opacity-100 transition-opacity duration-500" />
            <span className="relative flex items-center gap-2 font-semibold">
              {!canReanalyze ? (
                <>
                  <Clock className="h-4 w-4" />
                  Wait {formatTimeRemaining(cooldownRemaining)}
                </>
              ) : (
                <>
                  <RefreshCcw className="h-4 w-4 transition-transform group-hover/action:rotate-180 duration-500" />
                  Start Fresh Analysis
                </>
              )}
            </span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
