/**
 * AnalysisCache - In-memory cache for analysis results
 * 
 * Uncle Bob: "The best code is no code at all. The second best is code that runs once."
 * This cache prevents redundant Firebase queries during the same user session.
 * 
 * Single Responsibility: Manages temporal caching of analysis data
 * - Store analysis results in memory
 * - Automatically expire stale entries
 * - Provide type-safe cache operations
 */

import { logger } from './logger'

interface CacheEntry<T> {
  data: T
  timestamp: number
}

// Type for startAnalysis response
export interface AnalysisResponse {
  analysisId?: string
  cached?: boolean
  message?: string
  timePeriod?: string
  error?: string
}

export class AnalysisCache<T = AnalysisResponse> {
  private cache = new Map<string, CacheEntry<T>>()
  private readonly ttlMs: number

  constructor(ttlMinutes: number = 5) {
    this.ttlMs = ttlMinutes * 60 * 1000
    logger.debug('Analysis cache initialized', { ttlMinutes })
  }

  /**
   * Generate cache key from repository URL and time period
   * Uncle Bob: "Functions should do one thing, do it well, and do it only."
   */
  private getCacheKey(repoUrl: string, timePeriod: string): string {
    return `${repoUrl}:${timePeriod}`
  }

  /**
   * Check if cache entry is still valid (not expired)
   */
  private isValid(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.timestamp < this.ttlMs
  }

  /**
   * Get cached analysis if exists and is valid
   * Returns null if cache miss or expired
   * 
   * Sarah Drasner: "Silent operations for frequent calls"
   */
  get(repoUrl: string, timePeriod: string): T | null {
    const key = this.getCacheKey(repoUrl, timePeriod)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    if (!this.isValid(entry)) {
      this.cache.delete(key)
      // Don't log expired cache - too noisy
      return null
    }

    // Don't log cache hits - caller will log if needed
    return entry.data
  }

  /**
   * Store analysis in cache
   */
  set(repoUrl: string, timePeriod: string, data: T): void {
    const key = this.getCacheKey(repoUrl, timePeriod)
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    })
    logger.debug('Cache stored', { repoUrl, timePeriod })
  }

  /**
   * Invalidate specific cache entry
   * Used when forceNew=true
   */
  invalidate(repoUrl: string, timePeriod: string): void {
    const key = this.getCacheKey(repoUrl, timePeriod)
    const deleted = this.cache.delete(key)
    if (deleted) {
      logger.debug('Cache invalidated', { repoUrl, timePeriod })
    }
  }

  /**
   * Clear all cache entries
   * Useful for testing or memory management
   */
  clear(): void {
    const size = this.cache.size
    this.cache.clear()
    logger.debug('Cache cleared', { entriesRemoved: size })
  }

  /**
   * Get cache statistics for monitoring
   */
  getStats() {
    return {
      size: this.cache.size,
      ttlMs: this.ttlMs,
    }
  }
}

// Singleton instance - Uncle Bob: "Don't create what you don't need"
export const analysisCache = new AnalysisCache<AnalysisResponse>(5) // 5 minutes TTL
