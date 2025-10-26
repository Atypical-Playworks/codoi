// src/lib/actions.ts
"use server";

import { OptimizedAIAnalyzer } from "@/lib/ai-analyzer-optimized";
import { AnalysisService } from "@/lib/services/analysis-service";
import { FirebaseService } from "@/lib/firebase-service";
import { logger } from "@/lib/logger";
import { analysisCache } from "@/lib/analysis-cache";

// Helper function to convert Firestore Timestamps to ISO strings recursively
function serializeTimestamps(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  
  // Handle Firestore Timestamp objects
  if (typeof obj === 'object' && 'toDate' in obj && typeof obj.toDate === 'function') {
    return obj.toDate().toISOString();
  }
  
  // Handle Date objects
  if (obj instanceof Date) {
    return obj.toISOString();
  }
  
  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map(item => serializeTimestamps(item));
  }
  
  // Handle plain objects
  if (typeof obj === 'object') {
    const serialized: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        serialized[key] = serializeTimestamps(obj[key]);
      }
    }
    return serialized;
  }
  
  // Return primitive values as-is
  return obj;
}

// Robert C. Martin: Extract method - separate concerns
export async function startAnalysis(repoUrl: string, timePeriod: string = 'all', forceNew: boolean = false) {
  const logContext = { repoUrl, timePeriod, forceNew };
  
  try {
    // Uncle Bob: "The fastest code is the code that never runs"
    // Check memory cache first (5-minute TTL)
    if (!forceNew) {
      const cached = analysisCache.get(repoUrl, timePeriod);
      if (cached) {
        // Sarah Drasner: "Silent cache hits reduce noise"
        // Only log if this is a fresh request (no analysisId yet)
        logger.debug('💾 Cache hit - Retornando análisis inmediatamente', { 
          analysisId: cached.analysisId,
          source: 'memory-cache'
        });
        return cached;
      }
    } else {
      // Invalidate cache when forcing new analysis
      analysisCache.invalidate(repoUrl, timePeriod);
    }

    // If we reach here, no cache hit - log the search
    logger.info('🔍 Buscando análisis existente...', logContext);

    // CRITICAL: Check if there's already an analysis in progress (even with forceNew)
    // This prevents duplicate analyses when multiple requests arrive simultaneously
    const inProgressAnalysis = await FirebaseService.checkInProgressAnalysis(repoUrl, timePeriod);
    if (inProgressAnalysis && !forceNew) {
      logger.info('⏳ Análisis ya en proceso. Conectándote a la sesión activa...', { 
        analysisId: inProgressAnalysis.id,
        status: 'in-progress'
      });
      const response = {
        analysisId: inProgressAnalysis.id,
        cached: false,
        message: `Analysis already in progress`,
        timePeriod
      };
      analysisCache.set(repoUrl, timePeriod, response);
      return response;
    }

    // If forceNew but there's already one processing, wait for it
    if (inProgressAnalysis && forceNew) {
      logger.info('🔄 Re-análisis solicitado, pero hay uno en curso. Reutilizando el activo...', { 
        analysisId: inProgressAnalysis.id,
        action: 'reusing-active-analysis'
      });
      const response = {
        analysisId: inProgressAnalysis.id,
        cached: false,
        message: `Analysis already in progress`,
        timePeriod
      };
      analysisCache.set(repoUrl, timePeriod, response);
      return response;
    }

    // Check for completed analysis (only if not forced)
    if (!forceNew) {
      const existingAnalysis = await FirebaseService.checkExistingAnalysis(repoUrl, timePeriod);
      if (existingAnalysis) {
        logger.info('💾 Análisis completado encontrado. Recuperando desde base de datos...', { 
          analysisId: existingAnalysis.id,
          source: 'firebase',
          timePeriod
        });
        const response = {
          analysisId: existingAnalysis.id,
          cached: true,
          message: `Using existing ${timePeriod} analysis`,
          timePeriod
        };
        analysisCache.set(repoUrl, timePeriod, response);
        return response;
      }
    } else {
      // Invalidate ALL existing analyses (only completed ones)
      logger.info('🗑️  Invalidando análisis anteriores para crear uno nuevo...', logContext);
      const invalidateResult = await FirebaseService.invalidateAllAnalyses(repoUrl, timePeriod);
      logger.debug('Análisis invalidados', { count: invalidateResult.count });
    }

    // Create new analysis record
    const analysis = await FirebaseService.createAnalysis({
      githubUsername: repoUrl.split('/')[3], // Extract from URL
      repositoryUrl: repoUrl,
      timePeriod,
    });

    logger.info('Analysis created', { analysisId: analysis.id, ...logContext });

    // Start background processing
    processAnalysisInBackground(analysis.id, repoUrl, timePeriod);

    const response = {
      analysisId: analysis.id,
      cached: false,
      message: "Analysis started",
      timePeriod
    };
    
    // Store in cache for subsequent requests
    analysisCache.set(repoUrl, timePeriod, response);

    return response;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Failed to start analysis.";
    logger.error("Failed to start analysis", error, logContext);
    return { error: errorMessage };
  }
}

export async function getAnalysisStatus(analysisId: string) {
  try {
    const analysis = await FirebaseService.getAnalysis(analysisId);
    if (!analysis) {
      logger.warn('Analysis not found', { analysisId });
      return { error: "Analysis not found" };
    }

    logger.debug('Retrieved analysis status', { analysisId, status: analysis.status });
    
    // Serialize all Timestamps to ISO strings for Client Component compatibility
    return {
      status: analysis.status,
      currentStep: analysis.currentStep,
      completedSteps: analysis.completedSteps || [],
      results: serializeTimestamps(analysis.results), // Recursively serialize results
      errorMessage: analysis.errorMessage,
      createdAt: serializeTimestamps(analysis.createdAt),
      updatedAt: serializeTimestamps(analysis.updatedAt),
    };
  } catch (error) {
    logger.error("Failed to get analysis status", error, { analysisId });
    return { error: error instanceof Error ? error.message : "Failed to get analysis status" };
  }
}

export async function getHrReport(repoUrl: string, timePeriod: string = 'all', forceNew: boolean = false) {
  const logContext = { repoUrl, timePeriod, forceNew, reportType: 'HR' };
  
  try {
    // Always try to start analysis first to ensure data is available
    const analysisResult = await startAnalysis(repoUrl, timePeriod, forceNew);

    if ('error' in analysisResult && analysisResult.error) {
      logger.error("Failed to start analysis for HR report", new Error(analysisResult.error), logContext);
      return { data: null, error: analysisResult.error };
    }

    // Get the current status
    if (!analysisResult.analysisId) {
      return { data: null, error: "Analysis ID not available" };
    }
    
    const statusResult = await getAnalysisStatus(analysisResult.analysisId);

    // Uncle Bob: "Handle errors explicitly at the source"
    // If analysis not found (obsolete/deleted), invalidate cache and retry
    if ('error' in statusResult && statusResult.error === "Analysis not found") {
      logger.warn("Analysis not found (likely obsolete), invalidating cache", { 
        analysisId: analysisResult.analysisId, 
        ...logContext 
      });
      
      // Invalidate the bad cache entry
      analysisCache.invalidate(repoUrl, timePeriod);
      
      // Return error to trigger retry from client
      return { 
        data: null, 
        error: "Analysis no longer available. Please refresh to start a new analysis." 
      };
    }

    if (statusResult.status === 'completed' && statusResult.results?.aiAnalysis) {
      // Uncle Bob: "Tell, don't ask" - determine if this is cached based on completion time
      // If analysis was already completed when we started, it's cached
      const isCached = analysisResult.cached || statusResult.status === 'completed';
      
      // Sarah Doody: "Celebrate successful outcomes with positive language"
      logger.info('📊 Reporte para HR listo. Enviando insights...', { 
        analysisId: analysisResult.analysisId, 
        cached: isCached,
        source: isCached ? 'cache' : 'fresh-analysis'
      });

      const ai = statusResult.results.aiAnalysis
      let reportText: string | null = null
      
      if (typeof statusResult.results.hrReport === 'string') reportText = statusResult.results.hrReport
      else if (typeof ai === 'object' && ai !== null && 'hrReport' in ai && typeof ai.hrReport === 'string') reportText = ai.hrReport
      else if (typeof ai === 'object' && ai !== null && 'ai_raw' in ai && typeof ai.ai_raw === 'string') reportText = ai.ai_raw
      else if (typeof ai === 'string') reportText = ai
      else reportText = JSON.stringify(ai, null, 2)

      return { 
        data: reportText, 
        error: null, 
        cached: isCached,
        updatedAt: statusResult.updatedAt // Uncle Bob: "Provide timestamp for cooldown calculation"
      };
    } else if (statusResult.status === 'failed') {
      logger.error("❌ El análisis falló. Revisando detalles del error...", new Error(statusResult.errorMessage || "Unknown"), logContext);
      return { data: null, error: statusResult.errorMessage || "Analysis failed" };
    } else {
      // Uncle Bob: "Don't use exceptions for flow control"
      // Processing/pending is NOT an error - it's an expected state
      logger.debug('⏳ Análisis en progreso. Esperando resultados...', { 
        status: statusResult.status,
        currentStep: statusResult.currentStep 
      });
      return {
        data: null,
        error: null,  // ✅ Not an error - just not ready yet
        status: statusResult.status,
        processing: true  // ✅ Signal to UI to show progress
      };
    }
  } catch (error) {
    logger.error("Error in getHrReport", error, logContext);
    return { data: null, error: error instanceof Error ? error.message : "Failed to get HR report" };
  }
}

export async function getDevReport(repoUrl: string, timePeriod: string = 'all', forceNew: boolean = false) {
  const logContext = { repoUrl, timePeriod, forceNew, reportType: 'Dev' };
  
  try {
    const analysisResult = await startAnalysis(repoUrl, timePeriod, forceNew);

    if ('error' in analysisResult && analysisResult.error) {
      logger.error("Failed to start analysis for Dev report", new Error(analysisResult.error), logContext);
      return { data: null, error: analysisResult.error };
    }

    if (!analysisResult.analysisId) {
      return { data: null, error: "Analysis ID not available" };
    }
    
    const statusResult = await getAnalysisStatus(analysisResult.analysisId);

    // Uncle Bob: "Handle errors explicitly at the source"
    // If analysis not found (obsolete/deleted), invalidate cache and retry
    if ('error' in statusResult && statusResult.error === "Analysis not found") {
      logger.warn("Analysis not found (likely obsolete), invalidating cache", { 
        analysisId: analysisResult.analysisId, 
        ...logContext 
      });
      
      // Invalidate the bad cache entry
      analysisCache.invalidate(repoUrl, timePeriod);
      
      // Return error to trigger retry from client
      return { 
        data: null, 
        error: "Analysis no longer available. Please refresh to start a new analysis." 
      };
    }

    if (statusResult.status === 'completed' && statusResult.results?.aiAnalysis) {
      // Uncle Bob: "Tell, don't ask" - determine if this is cached based on completion time
      // If analysis was already completed when we started, it's cached
      const isCached = analysisResult.cached || statusResult.status === 'completed';
      
      // Jesse James Garrett: "Provide clear feedback about system state"
      logger.info('👨‍💻 Reporte técnico preparado. Mostrando roadmap personalizado...', { 
        analysisId: analysisResult.analysisId, 
        cached: isCached,
        source: isCached ? 'cache' : 'fresh-analysis'
      });

      const ai = statusResult.results.aiAnalysis
      let reportText: string | null = null
      
      if (typeof statusResult.results.devReport === 'string') reportText = statusResult.results.devReport
      else if (typeof ai === 'object' && ai !== null && 'devReport' in ai && typeof ai.devReport === 'string') reportText = ai.devReport
      else if (typeof ai === 'object' && ai !== null && 'ai_raw' in ai && typeof ai.ai_raw === 'string') reportText = ai.ai_raw
      else if (typeof ai === 'string') reportText = ai
      else reportText = JSON.stringify(ai, null, 2)

      return { 
        data: reportText, 
        error: null, 
        cached: isCached,
        updatedAt: statusResult.updatedAt // Uncle Bob: "Provide timestamp for cooldown calculation"
      };
    } else if (statusResult.status === 'failed') {
      logger.error("Analysis failed", new Error(statusResult.errorMessage || "Unknown"), logContext);
      return { data: null, error: statusResult.errorMessage || "Analysis failed" };
    } else {
      // Uncle Bob: "Don't use exceptions for flow control"
      // Processing/pending is NOT an error - it's an expected state
      logger.debug('Analysis still processing', logContext);
      return {
        data: null,
        error: null,  // ✅ Not an error - just not ready yet
        status: statusResult.status,
        processing: true  // ✅ Signal to UI to show progress
      };
    }
  } catch (error) {
    logger.error("Error in getDevReport", error, logContext);
    return { data: null, error: error instanceof Error ? error.message : "Failed to get Dev report" };
  }
}

// Background processing function (simplified - in production this would be Firebase Functions)
async function processAnalysisInBackground(analysisId: string, repoUrl: string, timePeriod: string) {
  // Delegate to AnalysisService (Single Responsibility Principle)
  const aiAnalyzer = new OptimizedAIAnalyzer()
  const analysisService = new AnalysisService(aiAnalyzer)
  
  await analysisService.executeAnalysis({
    analysisId,
    repoUrl,
    timePeriod,
  })
}

export async function getSmartRoadmap(repoUrl: string, timePeriod: string = 'all') {
  const logContext = { repoUrl, timePeriod };
  
  try {
    const existingAnalysis = await FirebaseService.checkExistingAnalysis(repoUrl, timePeriod);
    if (!existingAnalysis) {
      logger.warn('No analysis found for roadmap', logContext);
      return { data: null, error: "Analysis not found. Please run analysis first." };
    }

    const statusResult = await getAnalysisStatus(existingAnalysis.id);
    
    if (statusResult.status === 'completed' && statusResult.results?.smartRoadmap) {
      logger.info('Returning smart roadmap', { analysisId: existingAnalysis.id });
      const roadmap = statusResult.results.smartRoadmap as string
      return { data: roadmap, error: null };
    } else if (statusResult.status === 'failed') {
      return { data: null, error: statusResult.errorMessage || "Analysis failed" };
    } else if (statusResult.status === 'completed' && !statusResult.results?.smartRoadmap) {
      return { data: null, error: "Roadmap not generated yet. This analysis may be from before the roadmap feature was added." };
    } else {
      return { data: null, error: "Analysis is still processing. Please try again in a few moments." };
    }
  } catch (error) {
    logger.error("Error in getSmartRoadmap", error, logContext);
    return { data: null, error: error instanceof Error ? error.message : "Failed to get smart roadmap" };
  }
}
