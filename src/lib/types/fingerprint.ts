/**
 * Fingerprint Types (Clean Architecture - Domain Contracts)
 * 
 * These types define explicit contracts for raw technical data extracted
 * from repositories. They enforce Single Responsibility and make dependencies
 * explicit. NO business logic or interpretation should live here.
 * 
 * Interpretation and professional naming is delegated to the AI analyzer.
 */

/**
 * CommitFingerprint: raw aggregated metrics from commit history.
 */
export interface CommitFingerprint {
  totalCommits: number
  periodDays: number
  avgCommitsPerDay: number
  dateRange: {
    start: string
    end: string
  }
  topFileExtensions: Array<{
    extension: string
    count: number
  }>
  topFiles: Array<{
    path: string
    commits: number
    additions: number
    deletions: number
  }>
  workHours: {
    peakHour: number
    weekdayPercentage: number
  }
  commitPatterns: {
    avgSize: number
    avgFiles: number
    totalAdditions: number
    totalDeletions: number
  }
  topKeywords: Array<{
    keyword: string
    count: number
  }>
  topConfigFiles: Array<{
    configFilename: string
    count: number
  }>
}

/**
 * ProjectFingerprint: raw project structure signals.
 */
export interface ProjectFingerprint {
  totalFiles: number
  fileExtensions: Record<string, number>
  configFiles: string[]
  directories: string[] // First 20 directories
  dependencies: Record<string, string>
  devDependencies: Record<string, string>
  hasGithubWorkflow: boolean
  hasTestFolder: boolean
}

/**
 * TechFingerprint: raw technology usage signals (extensions, config filenames, keywords).
 */
export interface TechFingerprint {
  fileExtensions: Record<string, number>
  configFilenames: Record<string, number>
  keywords: Record<string, number>
}

/**
 * Fingerprint: unified fingerprint containing all raw signals.
 * This is what gets passed to the AI analyzer for interpretation.
 */
export interface Fingerprint {
  repo: string
  timePeriod: string
  commit: CommitFingerprint
  project: ProjectFingerprint
  tech: TechFingerprint
}

/**
 * AIAnalysisResult: opaque type for AI-generated analysis.
 * The shape is determined by the LLM and can vary.
 */
export type AIAnalysisResult = Record<string, unknown>
