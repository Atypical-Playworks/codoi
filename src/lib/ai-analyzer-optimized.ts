import { generateText } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import type { Fingerprint, AIAnalysisResult } from "./types/fingerprint"
import type { IAIAnalyzer } from "./interfaces/ai-analyzer"

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})

/**
 * OptimizedAIAnalyzer (implements IAIAnalyzer interface)
 * 
 * This class is the CONCRETE implementation of the AI analyzer port.
 * It delegates all professional interpretation to Gemini LLM.
 * 
 * Clean Architecture: This is an adapter in the outer layer. The domain
 * layer (services) depends on IAIAnalyzer abstraction, not this class.
 */
export class OptimizedAIAnalyzer implements IAIAnalyzer {
  /**
   * Analyze fingerprint using Gemini AI.
   * The prompt explicitly instructs the model to only use the provided
   * fingerprint for interpretation. No local interpretation or hardcoded
   * fallbacks are produced by this code.
   */
  async analyze(fingerprint: Fingerprint): Promise<AIAnalysisResult> {
    console.log("[v0] Generating AI analysis from raw fingerprint...")

    const prompt = this.buildPrompt(fingerprint)

    try {
      console.log("[v0] Calling generative model with fingerprint prompt...")
      const { text } = await generateText({
        model: google("gemini-2.0-flash-exp"),
        prompt,
      })

      // Robert C. Martin: Clean the response before parsing
      // Gemini often wraps JSON in markdown code blocks (```json ... ```)
      let cleanedText = text.trim();
      
      // Remove markdown code block markers
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/^```json\s*\n/, '').replace(/\n```\s*$/, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/^```\s*\n/, '').replace(/\n```\s*$/, '');
      }

      // Try to parse JSON returned by the model. If parsing fails, return the
      // raw text under `ai_raw` so the caller can decide how to handle it.
      try {
        const parsed = JSON.parse(cleanedText)
        return parsed as AIAnalysisResult
      } catch (parseError) {
        console.warn("[v0] Failed to parse AI response as JSON:", parseError)
        // Store the CLEANED text, not the raw markdown
        return { ai_raw: cleanedText }
      }
    } catch (error) {
      console.error("[v0] Error calling AI:", error)
      // Do not synthesize domain knowledge locally. Return error info.
      return { error: String(error) }
    }
  }

  private buildPrompt(fingerprint: Fingerprint): string {
    // The prompt is explicit: interpret ONLY from the fingerprint and return
    // a single compact JSON object. No external assumptions, no heuristics.
    return `You are a professional technical analyst. You will receive a JSON
technical fingerprint containing repository-level signals (directories,
file extensions, config filenames, dependencies, commit aggregates and
detected raw keywords). Your ONLY job is to interpret that fingerprint and
return a compact JSON object with professional naming, grouping and narrative
useful for HR and Developer reports.

CRITICAL OUTPUT FORMAT:
You MUST return a valid JSON object with this EXACT structure:

{
  "repo_summary": {
    "project_name": "string - extracted from repo name",
    "description": "string - brief project description based on signals",
    "tech_stack": "string - summary of main technologies",
    "key_dependencies": ["array", "of", "strings"]
  },
  "developer_profile": {
    "roles": ["Frontend Developer", "Backend Developer", etc.],
    "tech_focus": ["React Development", "API Design", etc.],
    "work_patterns": {
      "primary_language": "string",
      "ui_development": "string - insights about UI work",
      "data_handling": "string - insights about data work",
      "commit_frequency": "string - analysis of commit patterns",
      "commit_size": "string - analysis of commit sizes",
      "work_hours": "string - insights about work timing"
    },
    "areas_of_expertise": ["string array of specific skills/components"]
  },
  "project_architecture": {
    "structure": "string - description of project structure",
    "modules": {
      "module_name": "description"
    },
    "data_management": "string",
    "ui_design": "string"
  },
  "recommendations": {
    "communication": "string - suggestion",
    "testing": "string - suggestion",
    "documentation": "string - suggestion"
  }
}

REQUIREMENTS:
- Use ONLY the data in the fingerprint. Do NOT assume or add data not present.
- Do NOT rely on external web requests or default heuristics.
- Output must be ONLY valid JSON (no markdown code blocks, no surrounding text).
- Be specific and actionable in your insights.
- Write in clear, professional language suitable for HR and technical audiences.

INSTRUCCIÓN IMPORTANTE (ES): "Interpreta y genera naming y estructura profesional solo basandote en este fingerprint técnico, no asumas nada fuera de los datos entregados. RETORNA SOLO JSON VÁLIDO."

Fingerprint:
${JSON.stringify(fingerprint, null, 2)}
`
  }
}