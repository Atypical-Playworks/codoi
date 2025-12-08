import type { Commit } from "../types"
import type { TechFingerprint } from "../types/fingerprint"

/**
 * TechnologyDetector (IA-first, raw signal extraction)
 * This extractor emits only raw events: file extension, config filename or keyword
 * detected in a commit. NO classification or mapping to human-friendly technology
 * names is performed here. Downstream AI is responsible for professional
 * interpretation.
 */
export interface TechEvent {
  extension?: string
  configFilename?: string
  keyword?: string
  eventDate: Date
  evidence: string[]
}

export class TechnologyDetector {
  /**
   * Detects raw signals (extensions, config filenames, keywords) from commits
   * and returns chronological events. No semantic grouping is performed.
   */
  detectTechnologies(commits: Commit[]): TechEvent[] {
    const events: TechEvent[] = []

    const sortedCommits = [...commits].sort(
      (a, b) => new Date(a.commit_date).getTime() - new Date(b.commit_date).getTime(),
    )

    for (const commit of sortedCommits) {
      const date = new Date(commit.commit_date)
      const files = (commit.raw_data as any)?.files || []

      // File-based events
      for (const file of files) {
        const filename = file.filename
        const parts = filename.split("/")
        const base = parts[parts.length - 1]
        const extParts = base.split(".")
        const ext = extParts.length > 1 ? extParts.pop()!.toLowerCase() : undefined

        if (ext) {
          events.push({ extension: ext, eventDate: date, evidence: [filename] })
        }

        if (this.isLikelyConfigFilename(base)) {
          events.push({ configFilename: base, eventDate: date, evidence: [filename] })
        }
      }

      // Keyword events from commit message (raw tokens)
      const tokens = this.tokenizeCommitMessage(commit.message || "")
      for (const t of tokens) {
        events.push({ keyword: t, eventDate: date, evidence: [commit.message] })
      }
    }

    return events.sort((a, b) => a.eventDate.getTime() - b.eventDate.getTime())
  }

  /**
   * Produce a TechFingerprint (explicit DTO) from events.
   */
  fingerprintFromEvents(events: TechEvent[]): TechFingerprint {
    const extCounts: Record<string, number> = {}
    const configCounts: Record<string, number> = {}
    const keywordCounts: Record<string, number> = {}

    for (const e of events) {
      if (e.extension) extCounts[e.extension] = (extCounts[e.extension] || 0) + 1
      if (e.configFilename) configCounts[e.configFilename] = (configCounts[e.configFilename] || 0) + 1
      if (e.keyword) keywordCounts[e.keyword] = (keywordCounts[e.keyword] || 0) + 1
    }

    return {
      fileExtensions: extCounts,
      configFilenames: configCounts,
      keywords: keywordCounts,
    }
  }

  private isLikelyConfigFilename(name: string) {
    return /^(package.json|package-lock.json|yarn.lock|pnpm-lock.yaml|pnpm-lock.yml|tsconfig.json|next.config.js|next.config.ts|tailwind.config.js|tailwind.config.ts|vite.config.js|vite.config.ts|Dockerfile|\.github|\.eslintrc|\.prettierrc|docker-compose.yml|Procfile|requirements.txt|pyproject.toml|Cargo.toml)$/i.test(
      name,
    )
  }

  private tokenizeCommitMessage(message: string) {
    return Array.from(
      new Set(
        (message || "")
          .toLowerCase()
          .split(/[^a-z0-9_\-]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 3),
      ),
    )
  }
}