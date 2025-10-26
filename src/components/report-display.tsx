"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getHrReport, getDevReport } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { HRSmartReportRenderer } from "./hr-report-view";
import { DevReport } from "./dev-report";
import { AnalysisProgress } from "./analysis-progress";
import { CachedAnalysisLoader } from "./cached-analysis-loader";
import { ReAnalyzeButton } from "./re-analyze-button";

export function ReportDisplay({ 
  repoUrl, 
  timePeriod = "1year",
  forceNew = false 
}: { 
  repoUrl: string; 
  timePeriod?: string;
  forceNew?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [isCached, setIsCached] = useState<boolean | null>(null);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [isNewAnalysis, setIsNewAnalysis] = useState(false); // Track if this is a new analysis
  const [isLoadingReports, setIsLoadingReports] = useState(false); // Uncle Bob: Separate loading states
  const [analysisTimestamp, setAnalysisTimestamp] = useState<string | null>(null); // For cooldown calculation
  const [hrReport, setHrReport] = useState<string | null>(null);
  const [devReport, setDevReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  // Robert C. Martin: Extract method - separate loading logic
  // Uncle Bob: useCallback makes function stable for dependency arrays
  const loadReports = useCallback(async () => {
    // Don Norman: "Make the system status visible to users"
    console.log('📥 Cargando reportes completos del análisis...');
    // Uncle Bob: Use dedicated state for loading reports (doesn't affect AnalysisProgress)
    setIsLoadingReports(true);
    setError(null);
    
    try {
      // Fetch both reports (they should be ready now since progress completed)
      // Use analysisId directly to avoid re-checking cache status
      const [hrResult, devResult] = await Promise.all([
        getHrReport(repoUrl, timePeriod, false),
        getDevReport(repoUrl, timePeriod, false),
      ]);

      // Uncle Bob: "Don't use exceptions for flow control"
      // Check if analysis is still processing (not an error state)
      if ((hrResult as any).processing || (devResult as any).processing) {
        // Analysis still processing - this shouldn't happen after onComplete
        console.warn('⏳ Los reportes aún se están generando. Por favor espera...');
        setIsLoadingReports(false);
        return;
      }

      if (hrResult.error || devResult.error) {
        const errorMessage = hrResult.error || devResult.error || "An unknown error occurred.";
        throw new Error(errorMessage);
      }

      // DON NORMAN: Communicate cache status - use the flag we set at the beginning
      // If reports return cached=true, then show as cached (even if it was new before completing)
      const cached = hrResult.cached || devResult.cached || false;
      setIsCached(cached);
      
      // Once reports are loaded, it's no longer "new" - it's now cached
      if (cached) {
        setIsNewAnalysis(false);
      }

      // Uncle Bob: "Capture timestamp for cooldown logic"
      // Store the analysis timestamp for re-analyze cooldown calculation
      if ((hrResult as any).updatedAt) {
        setAnalysisTimestamp((hrResult as any).updatedAt);
      }

      setHrReport(hrResult.data);
      setDevReport(devResult.data);
      setLoading(false); // Uncle Bob: ONLY set loading=false after reports are ready
      setIsLoadingReports(false);
      console.log('✅ Reportes cargados con éxito. Todo listo para mostrar!');
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "An error occurred while loading reports";
      setError(errorMessage);
      setLoading(false);
      setIsLoadingReports(false);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: errorMessage,
      });
    }
  }, [repoUrl, timePeriod, toast]);

  useEffect(() => {
    async function fetchReports() {
      setLoading(true);
      setError(null);
      
      // Robert C. Martin: If forceNew is true, trigger new analysis first
      if (forceNew) {
        console.log('🔄 Re-análisis solicitado. Iniciando análisis desde cero...');
        setIsCached(false);
        setIsNewAnalysis(true); // Mark as new analysis
        
        // Start the new analysis (this will invalidate the old one)
        try {
          const { startAnalysis } = await import("@/lib/actions");
          const result = await startAnalysis(repoUrl, timePeriod, true);
          console.log('🚀 Nuevo análisis iniciado:', result);
          
          if ('error' in result && result.error) {
            throw new Error(result.error);
          }
          
          // Store analysisId to pass to AnalysisProgress
          setAnalysisId(result.analysisId || null);
          
          // Keep in loading state - AnalysisProgress will show
          // When it completes, it will call loadReports()
          return;
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : "An error occurred";
          setError(errorMessage);
          setLoading(false);
          return;
        }
      }
      
      // Normal flow - start or get existing analysis first
      try {
        const { startAnalysis } = await import("@/lib/actions");
        const result = await startAnalysis(repoUrl, timePeriod, false);
        console.log('✨ Análisis obtenido:', result);
        
        if ('error' in result && result.error) {
          throw new Error(result.error);
        }
        
        // Store analysisId and cache status
        setAnalysisId(result.analysisId || null);
        const wasCached = result.cached || false;
        
        // If it's cached, we can load reports immediately
        if (wasCached) {
          console.log('💾 Análisis existente encontrado. Cargando reportes guardados...');
          // Uncle Bob: "Set state BEFORE async operations to prevent race conditions"
          // Set isCached immediately so render logic knows to show CachedAnalysisLoader
          setIsCached(true);
          setIsNewAnalysis(false);
          // Load reports - this will set loading=false when done
          await loadReports();
        } else {
          // New analysis - show progress
          console.log('🎯 Análisis nuevo detectado. Mostrando progreso en tiempo real...');
          setIsCached(false);
          setIsNewAnalysis(true); // Mark as new analysis
          // DON'T call loadReports() here - wait for AnalysisProgress onComplete
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "An error occurred";
        setError(errorMessage);
        setLoading(false);
      }
    }

    fetchReports();
  }, [repoUrl, timePeriod, forceNew, loadReports]);

  if (loading) {
    // Don Norman: Different feedback for cached vs new analysis
    console.log('🔄 Estado de carga:', { loading, isCached, analysisId, isNewAnalysis });
    
    if (isCached === null) {
      // Initial state - checking for cached analysis
      console.log('🔍 Buscando análisis previo en la base de datos...');
      return <CachedAnalysisLoader repoUrl={repoUrl} isCached={false} />;
    } else if (isCached) {
      // Found cached analysis - show quick loader
      console.log('⚡ Análisis encontrado! Cargando resultados guardados...');
      return <CachedAnalysisLoader repoUrl={repoUrl} isCached={true} />;
    } else {
      // New analysis - show full progress
      console.log('🎬 Iniciando análisis en tiempo real...');
      return (
        <AnalysisProgress
          repoUrl={repoUrl}
          analysisId={analysisId || undefined}
          onComplete={async () => {
            // Don Norman: When progress completes, load the actual reports
            console.log('🎉 ¡Análisis completado! Preparando reportes finales...');
            
            // Robert C. Martin: Clean up URL - remove forceNew and timestamp
            // This prevents accidental re-analysis on page reload
            const cleanUrl = `/analysis?repoUrl=${encodeURIComponent(repoUrl)}&timePeriod=${timePeriod}`;
            router.replace(cleanUrl);
            
            // Uncle Bob: "Wait for router to settle before loading reports"
            // This prevents flash of AnalysisProgress when loading state changes
            await new Promise(resolve => setTimeout(resolve, 100));
            
            await loadReports();
          }}
          onError={(err) => {
            setError(err);
            setLoading(false);
          }}
        />
      );
    }
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error} Please check the repository URL and ensure it&apos;s a public repository.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-700">
      {/* Gil Huybrecht: Header with personality and hierarchy */}
      <div className="relative">
        {/* Jony Ive: Ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-blue-500/5 to-purple-500/5 blur-2xl -z-10" />
        
        <Card className="border-2 shadow-strong overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              {/* Left: Title and URL */}
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">
                    Analysis Complete
                  </h1>
                  {/* Gil Huybrecht: Celebratory sparkle */}
                  <span className="text-3xl animate-float">✨</span>
                </div>
                <p className="text-sm text-muted-foreground font-mono bg-muted/30 px-4 py-2 rounded-lg border border-border/50 break-all">
                  {repoUrl}
                </p>
              </div>
              
              {/* Right: Status badges and actions */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* Cache indicator - Don Norman: Visibility of system status */}
                {isCached && !isNewAnalysis && (
                  <div className="relative group/badge">
                    <div className="absolute inset-0 bg-green-500/20 blur-lg rounded-full opacity-0 group-hover/badge:opacity-100 transition-opacity duration-300" />
                    <div className="relative flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 shadow-soft transition-all duration-300 hover:scale-105">
                      <div className="h-2.5 w-2.5 rounded-full bg-green-600 dark:bg-green-500 animate-pulse-slow" />
                      <span className="text-sm font-semibold text-green-800 dark:text-green-300">
                        Cached Result
                      </span>
                    </div>
                  </div>
                )}
                
                {/* Re-analyze button - Uncle Bob: "Always show when reports are loaded" */}
                {(hrReport || devReport) && analysisTimestamp && (
                  <ReAnalyzeButton 
                    repoUrl={repoUrl} 
                    timePeriod={timePeriod}
                    lastAnalysisTimestamp={analysisTimestamp}
                  />
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Gil Huybrecht: Tabs with microinteractions */}
      <Tabs defaultValue="hr-report" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 p-1.5 h-auto gap-2 bg-muted/50 border-2 border-border/50 shadow-soft">
          <TabsTrigger 
            value="hr-report"
            className="
              data-[state=active]:bg-background 
              data-[state=active]:shadow-lg
              data-[state=active]:border-2
              data-[state=active]:border-primary/30
              transition-all duration-300
              hover:scale-[1.02]
              text-sm sm:text-base font-semibold
              py-3
              rounded-lg
            "
          >
            <span className="flex items-center gap-2">
              <span className="hidden sm:inline">👔</span>
              <span>HR Report</span>
            </span>
          </TabsTrigger>
          <TabsTrigger 
            value="developer-report"
            className="
              data-[state=active]:bg-background 
              data-[state=active]:shadow-lg
              data-[state=active]:border-2
              data-[state=active]:border-primary/30
              transition-all duration-300
              hover:scale-[1.02]
              text-sm sm:text-base font-semibold
              py-3
              rounded-lg
            "
          >
            <span className="flex items-center gap-2">
              <span className="hidden sm:inline">💻</span>
              <span>Dev Report</span>
            </span>
          </TabsTrigger>
          <TabsTrigger 
            value="roadmap"
            className="
              data-[state=active]:bg-background 
              data-[state=active]:shadow-lg
              data-[state=active]:border-2
              data-[state=active]:border-primary/30
              transition-all duration-300
              hover:scale-[1.02]
              text-sm sm:text-base font-semibold
              py-3
              rounded-lg
              relative
            "
          >
            <span className="flex items-center gap-2">
              <span className="hidden sm:inline">🚀</span>
              <span>Roadmap</span>
            </span>
            {/* Gil Huybrecht: Sparkle to draw attention */}
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="hr-report" className="animate-in fade-in slide-in-from-bottom duration-500">
          {hrReport && (
            <Card>
              <CardHeader>
                <CardTitle>HR Report</CardTitle>
                <CardDescription>
                  Job posting and candidate requirements based on codebase analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HRSmartReportRenderer content={hrReport} />
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="developer-report" className="animate-in fade-in slide-in-from-bottom duration-500">
          {devReport && <DevReport report={devReport} repoUrl={repoUrl} timePeriod={timePeriod} showRoadmap={false} />}
        </TabsContent>
        <TabsContent value="roadmap" className="animate-in fade-in slide-in-from-bottom duration-500">
          {devReport && <DevReport report={devReport} repoUrl={repoUrl} timePeriod={timePeriod} showRoadmap={true} />}
        </TabsContent>
      </Tabs>
    </div>
  );
}
