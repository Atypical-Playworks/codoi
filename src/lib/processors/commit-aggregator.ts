import type { Commit } from "../types"
import type { CommitFingerprint } from "../types/fingerprint"

/**
 * CommitAggregates (internal working type for aggregation logic)
 * This is used internally during aggregation. The final output is CommitFingerprint.
 */
interface CommitAggregates {
  totalCommits: number
  periodDays: number
  avgCommitsPerDay: number
  dateRange: {
    start: string
    end: string
  }
  fileExtensions: Record<string, number>
  configFilenames: Record<string, number>
  keywords: Record<string, number>
  topFiles: Array<{
    path: string
    commits: number
    additions: number
    deletions: number
  }>
  commitPatterns: {
    avgSize: number
    avgFiles: number
    totalAdditions: number
    totalDeletions: number
  }
  workHours: {
    peakHour: number
    weekdayPercentage: number
  }
}

export class CommitAggregator {
  /**
   * Aggregate commits into a raw technical fingerprint.
   */
  aggregate(commits: Commit[]): CommitAggregates {
    if (commits.length === 0) {
      throw new Error("No commits to aggregate")
    }

    // Sort commits by date
    const sortedCommits = [...commits].sort(
      (a, b) => new Date(a.commit_date).getTime() - new Date(b.commit_date).getTime(),
    )

    const startDate = new Date(sortedCommits[0].commit_date)
    const endDate = new Date(sortedCommits[sortedCommits.length - 1].commit_date)
    const periodDays = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)))

    const fileExtMap: Record<string, number> = {}
    const configFileMap: Record<string, number> = {}
    const keywordMap: Record<string, number> = {}
    const fileMap = new Map<string, { commits: number; additions: number; deletions: number }>()

    // Work hours distribution
    const hourDistribution: Record<string, number> = {}
    let weekdayCommits = 0

    let totalAdditions = 0
    let totalDeletions = 0
    let totalFilesChanged = 0

    for (const commit of sortedCommits) {
      const date = new Date(commit.commit_date)
      const hour = date.getHours()
      const dayOfWeek = date.getDay()

      // Hour distribution
      hourDistribution[hour] = (hourDistribution[hour] || 0) + 1

      // Weekday vs weekend
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        weekdayCommits++
      }

      totalAdditions += commit.additions || 0
      totalDeletions += commit.deletions || 0
      totalFilesChanged += commit.files_changed || 0

      const files = (commit.raw_data as any)?.files || []

      // Extract raw signals from files
      for (const file of files) {
        const filename = file.filename
        // Extensions
        const parts = filename.split(".")
        const ext = parts.length > 1 ? parts.pop()!.toLowerCase() : ""
        if (ext) fileExtMap[ext] = (fileExtMap[ext] || 0) + 1

        // Config filenames (raw)
        const base = filename.split("/").pop()!
        if (this.isLikelyConfigFilename(base)) {
          configFileMap[base] = (configFileMap[base] || 0) + 1
        }

        // Track file-level stats
        if (!fileMap.has(filename)) {
          fileMap.set(filename, { commits: 0, additions: 0, deletions: 0 })
        }
        const fileData = fileMap.get(filename)!
        fileData.commits++
        fileData.additions += file.additions || 0
        fileData.deletions += file.deletions || 0
      }

      // Extract raw keywords from commit message (no interpretation)
      const tokens = this.tokenizeCommitMessage(commit.message || "")
      for (const t of tokens) {
        keywordMap[t] = (keywordMap[t] || 0) + 1
      }
    }

    // Peak hour
    const peakHour = Number.parseInt(Object.entries(hourDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] || "0")

    const weekdayPercentage = Math.round((weekdayCommits / commits.length) * 100)

    // Top files
    const topFiles = Array.from(fileMap.entries())
      .map(([path, data]) => ({ path, ...data }))
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 10)

    return {
      totalCommits: commits.length,
      periodDays,
      avgCommitsPerDay: Math.round((commits.length / periodDays) * 10) / 10,
      dateRange: {
        start: sortedCommits[0].commit_date,
        end: sortedCommits[sortedCommits.length - 1].commit_date,
      },
      fileExtensions: fileExtMap,
      configFilenames: configFileMap,
      keywords: keywordMap,
      topFiles,
      commitPatterns: {
        avgSize: Math.round((totalAdditions + totalDeletions) / commits.length),
        avgFiles: Math.round((totalFilesChanged / commits.length) * 10) / 10,
        totalAdditions,
        totalDeletions,
      },
      workHours: {
        peakHour,
        weekdayPercentage,
      },
    }
  }

  /**
   * compactFingerprint
   * Returns the standardized CommitFingerprint (explicit DTO).
   * This output must NOT include semantic labels - only raw aggregated metrics.
   */
  compactFingerprint(aggregates: CommitAggregates): CommitFingerprint {
    return {
      totalCommits: aggregates.totalCommits,
      periodDays: aggregates.periodDays,
      avgCommitsPerDay: aggregates.avgCommitsPerDay,
      dateRange: aggregates.dateRange,
      topFileExtensions: Object.entries(aggregates.fileExtensions)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([ext, count]) => ({ extension: ext, count })),
      topFiles: aggregates.topFiles,
      workHours: aggregates.workHours,
      commitPatterns: aggregates.commitPatterns,
      topKeywords: Object.entries(aggregates.keywords)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([kw, count]) => ({ keyword: kw, count })),
      topConfigFiles: Object.entries(aggregates.configFilenames)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([name, count]) => ({ configFilename: name, count })),
    }
  }

  private isLikelyConfigFilename(name: string) {
    // Heuristic: common config filenames and files without extension like Dockerfile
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