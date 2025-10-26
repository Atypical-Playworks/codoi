import type { ProjectFingerprint } from "../types/fingerprint"

/**
 * ProjectStructureAnalyzer (IA-first, raw fingerprint)
 * NOTE: This analyzer ONLY extracts raw technical signals (directories, file extensions,
 * config filenames, dependencies). It MUST NOT attempt to classify project type,
 * framework or architecture. Any professional interpretation or grouping is the
 * responsibility of the downstream AI.
 */

export interface PackageJson {
  name?: string
  version?: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  scripts?: Record<string, string>
}

export class ProjectStructureAnalyzer {
  async analyzeFromGitHub(owner: string, repo: string, token?: string): Promise<ProjectFingerprint> {
    console.log("[v0] Analyzing project structure (raw fingerprint) from latest commit...")

    interface GitHubCommit {
      commit: {
        tree: {
          sha: string;
        };
      };
    }

    // Fetch latest commit (try main then master)
    const branches = ["main", "master"]
    let latestCommit: GitHubCommit | null = null
    for (const b of branches) {
      try {
        const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" }
        if (token) headers.Authorization = `Bearer ${token}`
        const resp = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits/${b}`, {
          headers,
        })
        if (resp.ok) {
          latestCommit = await resp.json()
          break
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (_e) {
        // Continue trying other branches - network errors are expected for non-existent branches
      }
    }

    if (!latestCommit) throw new Error("Could not fetch latest commit from main or master branch")

    return this.analyzeTree(owner, repo, latestCommit.commit.tree.sha, token)
  }

  private async analyzeTree(owner: string, repo: string, treeSha: string, token?: string): Promise<ProjectFingerprint> {
    // Fetch tree (file structure)
    const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" }
    if (token) headers.Authorization = `Bearer ${token}`
    const treeResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`, {
      headers,
    })

    if (!treeResponse.ok) {
      throw new Error("Could not fetch repository tree")
    }

    const tree = await treeResponse.json()
    const files: Array<{ path: string; type: string }> = tree.tree

    // Try to fetch package.json (for dependencies)
    let packageJson: PackageJson | null = null
    const packageJsonFile = files.find((f) => f.path === "package.json")
    if (packageJsonFile) {
      try {
        const headers: Record<string, string> = { Accept: "application/vnd.github.v3+json" }
        if (token) headers.Authorization = `Bearer ${token}`
        const packageResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/package.json`, {
          headers,
        })
        if (packageResponse.ok) {
          const packageData = await packageResponse.json()
          const content = Buffer.from(packageData.content, "base64").toString("utf-8")
          packageJson = JSON.parse(content)
        }
      } catch (error) {
        console.warn("[v0] Could not parse package.json:", error)
      }
    }

    const filesByExtension: Record<string, number> = {}
    const directories = new Set<string>()
    const configFiles: string[] = []

    for (const file of files) {
      if (file.type === "tree") {
        directories.add(file.path)
      } else if (file.type === "blob") {
        const ext = file.path.split(".").pop() || ""
        filesByExtension[ext] = (filesByExtension[ext] || 0) + 1

        const base = file.path.split("/").pop()!
        if (this.isLikelyConfigFilename(base)) configFiles.push(file.path)
      }
    }

    const hasGithubWorkflow = files.some((f) => f.path.startsWith(".github/workflows/"))
    const hasTestFolder = Array.from(directories).some((d) => /test/i.test(d) || d.includes("tests") || d.includes("__tests__"))

    return {
      totalFiles: files.filter((f) => f.type === "blob").length,
      fileExtensions: filesByExtension,
      configFiles,
      directories: Array.from(directories).slice(0, 20),
      dependencies: packageJson?.dependencies || {},
      devDependencies: packageJson?.devDependencies || {},
      hasGithubWorkflow,
      hasTestFolder,
    }
  }

  private isLikelyConfigFilename(name: string) {
    return /^(package.json|package-lock.json|yarn.lock|pnpm-lock.yaml|pnpm-lock.yml|tsconfig.json|next.config.js|next.config.ts|tailwind.config.js|tailwind.config.ts|vite.config.js|vite.config.ts|Dockerfile|\.github|\.eslintrc|\.prettierrc|docker-compose.yml|Procfile|requirements.txt|pyproject.toml|Cargo.toml)$/i.test(
      name,
    )
  }
}