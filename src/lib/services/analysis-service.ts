/**
 * AnalysisService (Clean Architecture - Application Layer)
 * 
 * This service encapsulates the core analysis orchestration logic (Single Responsibility Principle).
 * It coordinates:
 * 1. Data fetching from GitHub
 * 2. Fingerprint extraction via processors
 * 3. AI analysis via IAIAnalyzer abstraction
 * 4. Persistence via FirebaseService
 * 
 * By depending on IAIAnalyzer interface (not concrete implementation), this service
 * respects Dependency Inversion Principle and enables testability.
 * 
 * Uncle Bob would approve: "A use case orchestrates the flow of data to and from
 * the entities and directs those entities to use their enterprise business rules."
 */

import { CommitAggregator } from "../processors/commit-aggregator"
import { ProjectStructureAnalyzer } from "../processors/project-structure-analyzer"
import { TechnologyDetector } from "../processors/technology-detector"
import { parseRepoUrl, getCommits } from "../github"
import { FirebaseService } from "../firebase-service"
import { generateSmartRoadmap } from "./smart-roadmap-generator"
import { logger } from "../logger"
import type { IAIAnalyzer } from "../interfaces/ai-analyzer"
import type { Fingerprint } from "../types/fingerprint"

export interface AnalysisRequest {
  analysisId: string
  repoUrl: string
  timePeriod: string
}

export interface AnalysisResult {
  success: boolean
  error?: string
}

/**
 * AnalysisService orchestrates the analysis pipeline.
 * It's responsible for coordinating the workflow, but NOT for domain logic
 * (domain logic lives in processors and AI analyzer).
 */
export class AnalysisService {
  constructor(private readonly aiAnalyzer: IAIAnalyzer) {}

  /**
   * Execute the full analysis pipeline:
   * 1. Fetch data from GitHub
   * 2. Extract raw fingerprints (commit, project, tech)
   * 3. Delegate interpretation to AI
   * 4. Store results
   */
  async executeAnalysis(request: AnalysisRequest): Promise<AnalysisResult> {
    const { analysisId, repoUrl, timePeriod } = request
    const logContext = logger.child({ analysisId, repoUrl, timePeriod })

    try {
      logContext.info('Starting analysis')

      // Update status to processing
      await FirebaseService.updateAnalysisStatus(analysisId, "processing")

      // Phase 1: Data Fetching
      await FirebaseService.updateAnalysisStep(analysisId, 'fetch')
      const { owner, repo } = parseRepoUrl(repoUrl)
      const commits = await getCommits(owner, repo, 100, timePeriod)
      logContext.debug('Fetched commits', { count: commits.length })

      // Phase 2: Extract raw fingerprints
      await FirebaseService.updateAnalysisStep(analysisId, 'commits')
      const structureAnalyzer = new ProjectStructureAnalyzer()
      const commitAggregator = new CommitAggregator()
      const techDetector = new TechnologyDetector()

      const commitAggregates = commitAggregator.aggregate(commits as never)
      const commitFingerprint = commitAggregator.compactFingerprint(commitAggregates)

      await FirebaseService.updateAnalysisStep(analysisId, 'structure')
      const projectFingerprint = await structureAnalyzer.analyzeFromGitHub(owner, repo)

      await FirebaseService.updateAnalysisStep(analysisId, 'tech')
      const techEvents = techDetector.detectTechnologies(commits as never)
      const techFingerprint = techDetector.fingerprintFromEvents(techEvents)

      // Phase 3: Build unified fingerprint
      const fingerprint: Fingerprint = {
        repo: `${owner}/${repo}`,
        timePeriod,
        commit: commitFingerprint,
        project: projectFingerprint,
        tech: techFingerprint,
      }

      // Phase 4: Delegate to AI for interpretation (Dependency Inversion)
      await FirebaseService.updateAnalysisStep(analysisId, 'ai')
      const aiAnalysis = await this.aiAnalyzer.analyze(fingerprint)

      // Phase 5: Generate Smart Roadmap (automatic, context-aware)
      await FirebaseService.updateAnalysisStep(analysisId, 'roadmap')
      let smartRoadmap = null
      try {
        const roadmapResult = await generateSmartRoadmap({
          fingerprint,
          aiAnalysis,
        })
        smartRoadmap = roadmapResult.roadmap
        logContext.debug('Smart roadmap generated')
      } catch (roadmapError) {
        logContext.warn('Failed to generate roadmap (non-critical)', { error: roadmapError })
      }

      // Phase 6: Store results
      await FirebaseService.updateAnalysisStatus(analysisId, "completed", {
        results: {
          aiAnalysis,
          fingerprint,
          smartRoadmap,
          timePeriod,
          processedAt: new Date(),
        },
        completedSteps: ['fetch', 'commits', 'structure', 'tech', 'ai', 'roadmap'],
      })

      logContext.info('Analysis completed successfully')
      return { success: true }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error during analysis";
      logContext.error('Analysis failed', error)

      try {
        await FirebaseService.updateAnalysisStatus(analysisId, "failed", {
          errorMessage,
        })
      } catch (updateError) {
        logContext.error('CRITICAL: Failed to update error status', updateError)
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : "Analysis failed",
      }
    }
  }
}
