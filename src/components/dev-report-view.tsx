/**
 * Developer-Focused Report View
 * 
 * Don Norman Principle: "Design for the expert user"
 * - Developers care about: architecture, patterns, tech debt, code quality
 * - Focus on: technical depth, metrics, actionable improvements
 * 
 * Robert C. Martin Principle: Single Responsibility
 * - This component serves ONLY developer needs
 * - Separated from HR/business concerns
 */

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Code2, 
  GitBranch, 
  Layers, 
  AlertTriangle,
  CheckCircle2,
  Database,
  FileCode,
  Zap,
  Activity,
  PackageOpen,
  Cpu,
  FolderTree,
  LucideIcon
} from "lucide-react"

interface DevReportData {
  repo_summary?: {
    project_name?: string
    description?: string
    tech_stack?: string
    key_dependencies?: string[]
  }
  developer_profile?: {
    tech_focus?: string[]
    work_patterns?: {
      primary_language?: string
      ui_development?: string
      data_handling?: string
      commit_frequency?: string
      commit_size?: string
      work_hours?: string
    }
    areas_of_expertise?: string[]
  }
  project_architecture?: {
    structure?: string
    modules?: Record<string, string>
    data_management?: string
    ui_design?: string
  }
  recommendations?: {
    [key: string]: string | undefined
  }
}

function tryParseJSON(content: string): DevReportData | null {
  try {
    const cleaned = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    return JSON.parse(cleaned)
  } catch (error) {
    console.error('[DEV-REPORT-VIEW] Failed to parse JSON:', error)
    return null
  }
}

function TechMetricCard({ label, value, icon: Icon, variant = "default" }: { 
  label: string
  value: string
  icon?: LucideIcon
  variant?: "default" | "warning" | "success"
}) {
  const bgColors = {
    default: "bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700",
    warning: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800",
    success: "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800"
  }
  
  const iconColors = {
    default: "text-gray-600 dark:text-gray-400",
    warning: "text-amber-600 dark:text-amber-400",
    success: "text-emerald-600 dark:text-emerald-400"
  }

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${bgColors[variant]}`}>
      {Icon && <Icon className={`h-4 w-4 mt-0.5 flex-shrink-0 ${iconColors[variant]}`} />}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-mono text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
          {label}
        </p>
        <p className="text-sm text-gray-900 dark:text-gray-100 leading-relaxed font-mono">
          {value}
        </p>
      </div>
    </div>
  )
}

export function DevReportView({ data }: { data: DevReportData }) {
  return (
    <div className="space-y-6">
      {/* Codebase Overview */}
      <Card className="border-blue-300 dark:border-blue-700">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Code2 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <CardTitle className="text-xl font-mono">{data.repo_summary?.project_name || "Repository"}</CardTitle>
              <CardDescription className="text-sm">Technical Analysis Report</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.repo_summary?.description && (
            <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-gray-700 dark:text-gray-300 font-mono">
                {data.repo_summary.description}
              </p>
            </div>
          )}
          
          {data.repo_summary?.tech_stack && (
            <TechMetricCard 
              label="Tech Stack" 
              value={data.repo_summary.tech_stack}
              icon={Cpu}
            />
          )}
          
          {data.repo_summary?.key_dependencies && data.repo_summary.key_dependencies.length > 0 && (
            <div>
              <p className="text-xs font-mono text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                <PackageOpen className="h-3 w-3" />
                Dependencies
              </p>
              <div className="flex flex-wrap gap-1.5">
                {data.repo_summary.key_dependencies.map((dep, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs font-mono bg-gray-800 dark:bg-gray-700 text-gray-100">
                    {dep}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Architecture & Patterns */}
      {data.project_architecture && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-purple-500" />
              <CardTitle className="text-lg font-mono">Architecture & Patterns</CardTitle>
            </div>
            <CardDescription>Structural analysis and module organization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.project_architecture.structure && (
              <TechMetricCard 
                label="Project Structure" 
                value={data.project_architecture.structure}
                icon={FolderTree}
              />
            )}
            
            {data.project_architecture.modules && Object.keys(data.project_architecture.modules).length > 0 && (
              <div>
                <p className="text-xs font-mono text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Module Breakdown
                </p>
                <div className="space-y-2">
                  {Object.entries(data.project_architecture.modules).map(([key, value]) => (
                    <div key={key} className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                      <p className="text-xs font-mono font-semibold text-purple-700 dark:text-purple-400 uppercase mb-1">
                        /{key}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.project_architecture.data_management && (
              <TechMetricCard 
                label="Data Layer" 
                value={data.project_architecture.data_management}
                icon={Database}
              />
            )}

            {data.project_architecture.ui_design && (
              <TechMetricCard 
                label="UI Framework" 
                value={data.project_architecture.ui_design}
                icon={Layers}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Development Patterns & Metrics */}
      {data.developer_profile?.work_patterns && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-lg font-mono">Development Metrics</CardTitle>
            </div>
            <CardDescription>Code patterns and developer behavior analysis</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {data.developer_profile.work_patterns.primary_language && (
              <TechMetricCard 
                label="Primary Language" 
                value={data.developer_profile.work_patterns.primary_language}
                icon={Code2}
                variant="success"
              />
            )}
            {data.developer_profile.work_patterns.commit_frequency && (
              <TechMetricCard 
                label="Commit Frequency" 
                value={data.developer_profile.work_patterns.commit_frequency}
                icon={GitBranch}
              />
            )}
            {data.developer_profile.work_patterns.commit_size && (
              <TechMetricCard 
                label="Avg Commit Size" 
                value={data.developer_profile.work_patterns.commit_size}
                icon={FileCode}
              />
            )}
            {data.developer_profile.work_patterns.work_hours && (
              <TechMetricCard 
                label="Active Hours" 
                value={data.developer_profile.work_patterns.work_hours}
                icon={Zap}
              />
            )}
            {data.developer_profile.work_patterns.ui_development && (
              <TechMetricCard 
                label="UI Development" 
                value={data.developer_profile.work_patterns.ui_development}
                icon={Layers}
              />
            )}
            {data.developer_profile.work_patterns.data_handling && (
              <TechMetricCard 
                label="Data Handling" 
                value={data.developer_profile.work_patterns.data_handling}
                icon={Database}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Technical Focus Areas */}
      {data.developer_profile?.areas_of_expertise && data.developer_profile.areas_of_expertise.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-lg font-mono">Code Coverage Analysis</CardTitle>
            </div>
            <CardDescription>Components and features implemented</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1.5">
              {data.developer_profile.areas_of_expertise.map((area, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm font-mono">
                  <span className="text-emerald-500 mt-0.5">✓</span>
                  <span className="text-gray-700 dark:text-gray-300 flex-1">{area}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Technical Debt & Recommendations */}
      {data.recommendations && Object.keys(data.recommendations).length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-900/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <CardTitle className="text-lg font-mono">Technical Debt & Action Items</CardTitle>
            </div>
            <CardDescription>Refactoring opportunities and improvements</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(data.recommendations).map(([key, value]) => (
              value && (
                <div key={key} className="p-4 rounded-lg bg-white dark:bg-gray-900 border-l-4 border-amber-500">
                  <p className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-400 uppercase tracking-wider mb-2">
                    [{key.replace(/_/g, '_').toUpperCase()}]
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-mono">
                    {value}
                  </p>
                </div>
              )
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export function DevSmartReportRenderer({ content }: { content: string }) {
  const parsedData = tryParseJSON(content)
  
  if (parsedData) {
    return <DevReportView data={parsedData} />
  }
  
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert">
      <p className="text-amber-600 dark:text-amber-400 font-semibold mb-4">
        ⚠️ Unable to parse analysis data. Showing raw output:
      </p>
      <pre className="whitespace-pre-wrap text-sm font-mono">{content}</pre>
    </div>
  )
}
