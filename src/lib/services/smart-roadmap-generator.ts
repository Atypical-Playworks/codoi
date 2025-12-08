/**
 * Smart Learning Roadmap Generator
 * 
 * Don Norman Principle: "Design that anticipates user needs"
 * - Automatically generates roadmap from codebase analysis
 * - No manual input required - we already have all the data
 * - Contextual, personalized, actionable
 * 
 * Robert C. Martin Principle: "Functions should do one thing well"
 * - Single responsibility: generate roadmap from fingerprint
 */

import { generateText } from "ai"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import type { Fingerprint, AIAnalysisResult } from "@/lib/types/fingerprint"

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})

export interface SmartRoadmapInput {
  fingerprint: Fingerprint
  aiAnalysis: AIAnalysisResult
}

export interface SmartRoadmapOutput {
  roadmap: string
}

/**
 * Generates a personalized learning roadmap based on ACTUAL codebase analysis.
 * 
 * Unlike generic AI advice, this uses:
 * 1. Current skills detected from commit patterns
 * 2. Technologies actually used in the project
 * 3. Gaps identified by technical analysis
 * 4. Recommendations from codebase review
 */
export async function generateSmartRoadmap(
  input: SmartRoadmapInput
): Promise<SmartRoadmapOutput> {
  const { fingerprint, aiAnalysis } = input

  // Extract detected skills from fingerprint
  const topExtensions = fingerprint.commit.topFileExtensions
    .slice(0, 5)
    .map(e => e.extension)
    .join(", ")
  
  const topKeywords = fingerprint.commit.topKeywords
    .slice(0, 10)
    .map(k => k.keyword)
    .join(", ")

  // Extract current expertise from AI analysis
  const aiData = aiAnalysis as any
  const currentRoles = aiData.developer_profile?.roles?.join(", ") || "Developer"
  const techFocus = aiData.developer_profile?.tech_focus?.join(", ") || "Not specified"
  const areasOfExpertise = aiData.developer_profile?.areas_of_expertise?.slice(0, 5).join("\n- ") || "None detected"

  // Extract gaps and recommendations
  const recommendations = aiData.recommendations || {}
  const identifiedGaps = Object.entries(recommendations)
    .map(([key, value]) => `${key.toUpperCase()}: ${value}`)
    .join("\n")

  const prompt = `You are an expert technical mentor creating a personalized 90-day learning roadmap for a developer.

IMPORTANT: Base your roadmap ONLY on the real data provided below. Do NOT make generic assumptions.

=== CURRENT SKILLS (Detected from Actual Code) ===
Primary Languages/Extensions: ${topExtensions}
Code Patterns & Keywords: ${topKeywords}
Current Role(s): ${currentRoles}
Technical Focus: ${techFocus}

Areas of Demonstrated Expertise:
- ${areasOfExpertise}

=== IDENTIFIED GAPS (From Codebase Analysis) ===
${identifiedGaps || "No major gaps identified - focus on advanced patterns"}

=== PROJECT CONTEXT ===
Repository: ${fingerprint.repo}
Commit Activity: ${fingerprint.commit.totalCommits} commits over ${fingerprint.commit.periodDays} days
Work Patterns: ${fingerprint.commit.workHours.weekdayPercentage}% weekday commits, peak hour ${fingerprint.commit.workHours.peakHour}

=== TASK ===
Create a practical 90-day learning roadmap in JSON format that:

1. **Builds on Strengths**: Leverage existing expertise (${topExtensions})
2. **Addresses Real Gaps**: Focus on the specific gaps identified above
3. **Project-Specific**: Recommendations should apply to THIS codebase
4. **Actionable**: Each item must be specific and measurable

Return ONLY valid JSON (no markdown) with this structure:

{
  "summary": "2-3 sentence overview of developer's current state and growth path",
  "strengths": [
    "Specific strength based on detected patterns"
  ],
  "growth_areas": [
    {
      "area": "Gap name",
      "why": "Why this matters for THIS project",
      "current_level": "Based on analysis"
    }
  ],
  "roadmap": {
    "month_1": {
      "focus": "Primary goal for month 1",
      "milestones": [
        {
          "task": "Specific actionable task",
          "resources": ["Concrete resource or approach"],
          "success_metric": "How to measure completion"
        }
      ]
    },
    "month_2": {
      "focus": "Primary goal for month 2",
      "milestones": [
        {
          "task": "Specific actionable task",
          "resources": ["Concrete resource or approach"],
          "success_metric": "How to measure completion"
        }
      ]
    },
    "month_3": {
      "focus": "Primary goal for month 3",
      "milestones": [
        {
          "task": "Specific actionable task",
          "resources": ["Concrete resource or approach"],
          "success_metric": "How to measure completion"
        }
      ]
    }
  },
  "next_steps": [
    "Immediate action to take this week"
  ]
}

Remember: Be specific to THIS codebase. Reference actual technologies found (${topExtensions}), actual gaps identified, and actual work patterns.`

  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-exp"),
      prompt,
    })

    return { roadmap: text }
  } catch (error) {
    console.error("[SmartRoadmap] Error generating roadmap:", error)
    throw new Error(`Failed to generate learning roadmap: ${error instanceof Error ? error.message : String(error)}`)
  }
}
