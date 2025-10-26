/**
 * IAIAnalyzer Interface (Clean Architecture - Dependency Inversion Principle)
 * 
 * This interface defines the contract for AI analyzers. By depending on this
 * abstraction instead of concrete implementations, we:
 * 1. Make the AI analyzer swappable (Gemini, GPT, Claude, or mock for testing)
 * 2. Enforce explicit input/output contracts
 * 3. Enable testing without real AI calls
 * 4. Follow Dependency Inversion: high-level policy doesn't depend on low-level detail
 * 
 * Uncle Bob would approve: "Depend upon abstractions, not concretions."
 */

import type { Fingerprint, AIAnalysisResult } from "../types/fingerprint"

export interface IAIAnalyzer {
  /**
   * Analyzes a technical fingerprint and returns professional interpretation.
   * The AI is responsible for all semantic naming, categorization, and insights.
   * 
   * @param fingerprint - Raw technical signals extracted from repository
   * @returns AI-generated analysis (structure determined by LLM)
   */
  analyze(fingerprint: Fingerprint): Promise<AIAnalysisResult>
}
