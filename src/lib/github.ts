// src/lib/github.ts

import { z } from "zod";
import { differenceInDays, getDay } from "date-fns";

const GITHUB_API_BASE_URL = "https://api.github.com";

const githubRepoUrlSchema = z
  .string()
  .url()
  .regex(/github\.com\/[^\/]+\/[^\/]+/, "Invalid GitHub repository URL format");

export function parseRepoUrl(repoUrl: string): { owner: string; repo: string } {
  const parsedUrl = githubRepoUrlSchema.parse(repoUrl);
  const pathParts = new URL(parsedUrl).pathname.split("/").filter(Boolean);
  if (pathParts.length < 2) {
    throw new Error("Invalid GitHub repository URL");
  }
  return { owner: pathParts[0], repo: pathParts[1] };
}

async function githubApiFetch(path: string) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Accept: "application/vnd.github.v3+json",
  };
  if (process.env.GITHUB_API_KEY) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_API_KEY}`;
  } else {
    console.warn("GITHUB_API_KEY not set. Using unauthenticated requests, which have a lower rate limit.");
  }

  const response = await fetch(`${GITHUB_API_BASE_URL}${path}`, { headers });

  if (!response.ok) {
    // For rate limit errors, provide a more specific message
    if (response.status === 403 && response.headers.get('X-RateLimit-Remaining') === '0') {
        const rateLimitReset = response.headers.get('X-RateLimit-Reset');
        const resetTime = rateLimitReset ? new Date(parseInt(rateLimitReset, 10) * 1000).toLocaleTimeString() : 'desconocido';
        throw new Error(`GitHub API rate limit exceeded. Please add a GITHUB_API_KEY to your .env.local file or wait until the limit resets at ${resetTime}.`);
    }
    const errorBody = await response.json();
    throw new Error(`GitHub API Error: ${response.status} ${response.statusText} - ${errorBody.message}`);
  }
  return response.json();
}

export async function getPackageJson(owner: string, repo: string) {
  try {
    const content = await githubApiFetch(`/repos/${owner}/${repo}/contents/package.json`);
    const decodedContent = Buffer.from(content.content, "base64").toString("utf-8");
    return JSON.parse(decodedContent);
  } catch (error) {
    console.error("Failed to fetch or parse package.json", error);
    return null;
  }
}

export async function getCommits(owner: string, repo: string, perPage = 100, timePeriod?: string) {
    // Build query parameters
    const params = new URLSearchParams({
        per_page: perPage.toString()
    });

    // Add time-based filtering if specified
    if (timePeriod && timePeriod !== 'all') {
        const since = getTimePeriodSince(timePeriod);
        if (since) {
            params.append('since', since.toISOString());
        }
    }

    // To get stats, we need to fetch each commit individually after getting the list.
    // This is expensive, so we'll limit it for now. A better approach might be a paginated background job.
    const commitList = await githubApiFetch(`/repos/${owner}/${repo}/commits?${params}`);

    interface GitHubCommit {
      sha: string;
      commit: {
        message: string;
        author: {
          name: string;
          email: string;
          date: string;
        };
      };
      files?: unknown[];
      stats?: {
        additions: number;
        deletions: number;
      };
    }

    // Fetch details for a smaller subset to avoid hitting rate limits aggressively.
    const detailedCommits = await Promise.all(
        commitList.slice(0, 50).map((commit: GitHubCommit) => githubApiFetch(`/repos/${owner}/${repo}/commits/${commit.sha}`))
    );

    return detailedCommits.map((commit: GitHubCommit) => ({
        sha: commit.sha,
        message: commit.commit.message,
        author_name: commit.commit.author.name,
        author_email: commit.commit.author.email,
        commit_date: commit.commit.author.date,
        files_changed: commit.files?.length || 0,
        additions: commit.stats?.additions || 0,
        deletions: commit.stats?.deletions || 0,
        raw_data: commit
    }));
}

function getTimePeriodSince(timePeriod: string): Date | null {
    const now = new Date();

    switch (timePeriod) {
        case '6months':
            now.setMonth(now.getMonth() - 6);
            return now;
        case '1year':
            now.setFullYear(now.getFullYear() - 1);
            return now;
        case '2years':
            now.setFullYear(now.getFullYear() - 2);
            return now;
        case 'all':
        default:
            return null;
    }
}


export async function getRepoTree(owner: string, repo: string) {
    try {
        const repoData = await githubApiFetch(`/repos/${owner}/${repo}`);
        const defaultBranch = repoData.default_branch;
        const branchData = await githubApiFetch(`/repos/${owner}/${repo}/branches/${defaultBranch}`);
        const treeSha = branchData.commit.commit.tree.sha;
        const treeData = await githubApiFetch(`/repos/${owner}/${repo}/git/trees/${treeSha}?recursive=1`);
        return treeData.tree;
    } catch(error) {
        console.error("Failed to fetch repo tree", error);
        return [];
    }
}

interface GitHubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      email: string;
      date: string;
    };
  };
  stats?: {
    additions: number;
    deletions: number;
    total: number;
  };
}

function analyzeCommits(commits: any[]) {
    if (commits.length === 0) {
      return {
        workPatternAnalysis: "Not enough commit data to analyze.",
        workPatterns: "Not enough commit data to analyze.",
        avgCommitSize: "N/A"
      };
    }
  
    const commitMetrics = {
      peakHours: {} as Record<string, number>,
      workdays: {} as Record<string, number>,
      totalCommits: commits.length,
      totalLinesChanged: 0,
    };
  
    const firstCommitDate = new Date(commits[commits.length - 1].commit_date);
    const lastCommitDate = new Date(commits[0].commit_date);
    const days = Math.max(differenceInDays(lastCommitDate, firstCommitDate), 1);
    const commitsPerDay = (commitMetrics.totalCommits / days).toFixed(1);
  
    for (const commit of commits) {
        const commitDate = new Date(commit.commit_date);
        const hour = commitDate.getHours();
        const day = getDay(commitDate);

        commitMetrics.peakHours[hour] = (commitMetrics.peakHours[hour] || 0) + 1;
        commitMetrics.workdays[day] = (commitMetrics.workdays[day] || 0) + 1;
        if(commit.raw_data?.stats) {
            commitMetrics.totalLinesChanged += commit.raw_data.stats.total;
        }
    }
  
    const [peakHour] = Object.entries(commitMetrics.peakHours).sort((a, b) => b[1] - a[1])[0] || ["N/A"];
    const totalWorkdayCommits = Object.values(commitMetrics.workdays).reduce((s, c) => s + c, 0);
    const weekdayCommits = Object.entries(commitMetrics.workdays).reduce((sum, [day, count]) => {
        const dayIndex = parseInt(day, 10);
        return (dayIndex > 0 && dayIndex < 6) ? sum + count : sum;
    }, 0);
    const weekdayPercentage = totalWorkdayCommits > 0 ? Math.round((weekdayCommits / totalWorkdayCommits) * 100) : 0;
    
    const avgLines = commitMetrics.totalCommits > 0 ? Math.round(commitMetrics.totalLinesChanged / commitMetrics.totalCommits) : 0;
    const commitStyle = `Estilo: Commits pequeños (${avgLines} líneas promedio)`;
  
    const workPatternAnalysis = `Horario pico: ${peakHour}:00-${parseInt(peakHour)+1}:00. Frecuencia: ${commitsPerDay} commits/día. ${commitStyle}. Disponibilidad: Lun-Vie (${weekdayPercentage}% del trabajo).`;
    const workPatterns = `Pico de productividad: ${peakHour}:00-${parseInt(peakHour)+1}:00. Frecuencia: ${commitsPerDay} commits/día. ${commitStyle}. Disponibilidad: Lun-Vie.`;

    return {
        workPatternAnalysis,
        workPatterns,
    };
  }

function getTechStack(pkg: Record<string, unknown> | null) {
  if (!pkg) return { main: "Not detected", all: [] };
  const dependencies = { 
    ...(typeof pkg.dependencies === 'object' && pkg.dependencies !== null ? pkg.dependencies : {}),
    ...(typeof pkg.devDependencies === 'object' && pkg.devDependencies !== null ? pkg.devDependencies : {})
  };
  const majorTech = ["react", "next", "vue", "angular", "typescript", "tailwindcss", "vite", "supabase"];
  const detected = Object.keys(dependencies)
    .filter(dep => majorTech.some(t => dep.toLowerCase().includes(t)))
  
  const mainStack = detected.slice(0, 3).join(', ');

  return { main: mainStack || "Not detected", all: detected };
}

interface TreeItem {
  path: string;
  type: string;
}

function analyzeStructure(tree: TreeItem[], pkg: Record<string, unknown> | null) {
    const gaps: string[] = [];
    const roadmap: string[] = [];
    const strengths: string[] = [];
    let complexityScore = 0;

    if (tree.length === 0) {
        return {
            criticalGaps: "Could not analyze repository structure.",
            improvementRoadmap: "Analyze repository to generate a roadmap.",
            detectedStrengths: "Analyze repository to detect strengths.",
            projectComplexity: "Unknown"
        }
    }

    const paths = tree.map((file: TreeItem) => file.path);
    const hasPkgJson = paths.some((p: string) => p.endsWith('package.json'));

    if (hasPkgJson && pkg) {
        strengths.push("✅ Project uses a standard package manager (npm/yarn/pnpm).");
        const deps = typeof pkg.dependencies === 'object' && pkg.dependencies !== null ? pkg.dependencies as Record<string, unknown> : {};
        if(deps.next || deps.react) {
            strengths.push("✅ Modernidad (Next.js/React detected).");
            complexityScore += 2;
        }
        if(deps.typescript) {
            strengths.push("✅ Type safety (TypeScript detected).");
            complexityScore += 1;
        }
    }

    // Check for testing
    const testingFrameworks = ['jest.config', 'vitest.config', 'cypress.json', 'playwright.config'];
    const hasTesting = paths.some((p: string) => testingFrameworks.some(framework => p.includes(framework)));
    if (!hasTesting) {
        gaps.push("❌ Testing: No testing framework config file detected. ACTION: Install Vitest + Testing Library.");
        roadmap.push("1. Agregar testing (1 semana) - Alto impacto.");
    } else {
        strengths.push("✅ Testing framework detected.");
        complexityScore += 1;
    }

    // Check for CI/CD
    const hasCI = paths.some((p: string) => p.includes('.github/workflows'));
    if (!hasCI) {
        gaps.push("❌ CI/CD: No GitHub Actions workflows detected. ACTION: Setup GitHub Actions.");
        roadmap.push("2. Setup CI/CD (2 días) - Alto impacto.");
    } else {
        strengths.push("✅ CI/CD workflow detected.");
        complexityScore += 1;
    }

    // Check for documentation
    const hasReadme = paths.some((p: string) => p.toLowerCase() === 'readme.md');
    if (!hasReadme) {
        gaps.push("⚠️ Documentation: No README.md found.");
        roadmap.push("3. Mejorar documentación (1 día) - Medio impacto.");
    } else {
        strengths.push("✅ README.md found.");
    }
    
    let projectComplexity = "Junior-level";
    if (complexityScore >= 4) {
        projectComplexity = "Senior-level";
    } else if (complexityScore >= 2) {
        projectComplexity = "Mid-level";
    }

    return {
        criticalGaps: gaps.length > 0 ? gaps.join("\n") : "✅ No critical gaps detected in project structure.",
        improvementRoadmap: roadmap.length > 0 ? roadmap.join("\n") : "El proyecto parece estar bien estructurado.",
        detectedStrengths: strengths.join("\n"),
        projectComplexity
    };
}

function generatePersonalizedRecommendations(gaps: string): string {
    const recommendations = [];
    if (gaps.includes("Testing")) {
        recommendations.push("• Para escalar: Implementar una estrategia de testing sólida antes de escalar el equipo.");
    }
    if (gaps.includes("CI/CD")) {
        recommendations.push("• Para mejorar: Automatizar los despliegues con un pipeline de CI/CD.");
    }
    if (gaps.includes("Documentation")) {
        recommendations.push("• Para mejorar: Documentar los componentes y APIs clave para facilitar el onboarding.");
    }
    if (recommendations.length === 0) {
        return "• Para aprender: Explorar técnicas avanzadas de optimización de rendimiento en el stack actual.";
    }
    return recommendations.join("\n");
}


export async function analyzeGitHubRepo(repoUrl: string, timePeriod: string = 'all') {
  const { owner, repo } = parseRepoUrl(repoUrl);

  const [pkg, commits, tree] = await Promise.all([
    getPackageJson(owner, repo),
    getCommits(owner, repo, 100, timePeriod),
    getRepoTree(owner, repo)
  ]);

  const { workPatternAnalysis, workPatterns } = analyzeCommits(commits);
  const { main: techStack, all: allTech } = getTechStack(pkg);
  const { criticalGaps, improvementRoadmap, detectedStrengths, projectComplexity } = analyzeStructure(tree, pkg);
  const personalizedRecommendations = generatePersonalizedRecommendations(criticalGaps);

  const hrData = {
    repoUrl,
    techStack,
    projectComplexity: `${projectComplexity} (estimado por la estructura y tecnologías)`,
    criticalGaps: criticalGaps.replace(/❌/g, "Gap:").replace(/⚠️/g, "Warning:"),
    onboardingTime: `Semana 1: Setup y familiarización. ${projectComplexity === 'Senior-level' ? 'Semanas 2-3: Primeras contribuciones complejas.' : 'Semanas 2-4: Primeras contribuciones.'}`,
    requiredSkills: `Must-have: ${techStack}. Nice-to-have: Experiencia con CI/CD, Testing automatizado.`,
    workPatterns: workPatterns,
  };

  const devData = {
    githubRepoUrl: repoUrl,
    techStackAnalysis: `Stack principal detectado: ${techStack}. Otras tecnologías notables: ${allTech.filter(t => !techStack.includes(t)).join(', ') || 'N/A'}.`,
    workPatternAnalysis,
    criticalGaps: criticalGaps,
    improvementRoadmap: improvementRoadmap,
    detectedStrengths: detectedStrengths,
    personalizedRecommendations: personalizedRecommendations,
  };

  return { hrData, devData };
}
