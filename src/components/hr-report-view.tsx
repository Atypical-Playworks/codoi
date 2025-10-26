/**
 * HR-Focused Report View
 * 
 * Don Norman Principle: "Design for the user's mental model"
 * - HR cares about: hiring, roles, cultural fit, team needs
 * - Focus on: people, skills, business value
 * 
 * Robert C. Martin Principle: Single Responsibility
 * - This component serves ONLY HR needs
 * - Separated from technical/developer concerns
 */

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Briefcase, 
  Target,
  TrendingUp,
  Lightbulb,
  Clock,
  Award,
  UserCheck,
  LucideIcon
} from "lucide-react"

interface HRReportData {
  repo_summary?: {
    project_name?: string
    description?: string
    tech_stack?: string
  }
  developer_profile?: {
    roles?: string[]
    tech_focus?: string[]
    work_patterns?: {
      commit_frequency?: string
      work_hours?: string
    }
    areas_of_expertise?: string[]
  }
  recommendations?: {
    [key: string]: string | undefined
  }
}

function tryParseJSON(content: string): HRReportData | null {
  try {
    const cleaned = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    return JSON.parse(cleaned)
  } catch (error) {
    console.error('[HR-REPORT-VIEW] Failed to parse JSON:', error)
    return null
  }
}

function JobPostingCard({ label, value, icon: Icon }: { label: string; value: string; icon?: LucideIcon }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border-2 border-red-200 dark:border-red-800">
      {Icon && <Icon className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-red-900 dark:text-red-200 uppercase tracking-wide mb-1">
          {label}
        </p>
        <p className="text-base text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
          {value}
        </p>
      </div>
    </div>
  )
}

export function HRReportView({ data }: { data: HRReportData }) {
  return (
    <div className="space-y-6">
      {/* Job Posting Header */}
      <Card className="border-red-300 dark:border-red-700 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/10 dark:to-orange-900/10">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
              <Briefcase className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <CardTitle className="text-2xl">Position Opening</CardTitle>
              <CardDescription className="text-base">
                {data.repo_summary?.project_name || "Software Development Position"}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {data.repo_summary?.description && (
            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
              {data.repo_summary.description}
            </p>
          )}
        </CardContent>
      </Card>

      {/* We're Looking For */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UserCheck className="h-6 w-6 text-red-500" />
            <CardTitle className="text-xl">We&apos;re Looking For</CardTitle>
          </div>
          <CardDescription>Ideal candidate profile for this role</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Roles - Prominent Display */}
          {data.developer_profile?.roles && data.developer_profile.roles.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                Job Titles
              </h3>
              <div className="flex flex-wrap gap-3">
                {data.developer_profile.roles.map((role, idx) => (
                  <Badge 
                    key={idx} 
                    variant="default" 
                    className="text-base py-2 px-4 bg-red-600 hover:bg-red-700"
                  >
                    {role}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Required Skills */}
          {data.developer_profile?.tech_focus && data.developer_profile.tech_focus.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                <Award className="h-4 w-4 text-red-500" />
                Required Skills
              </h3>
              <ul className="space-y-2">
                {data.developer_profile.tech_focus.map((skill, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-red-500 text-xl mt-0.5">✓</span>
                    <span className="text-base text-gray-700 dark:text-gray-300 flex-1 font-medium">
                      {skill}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Experience & Expertise */}
          {data.developer_profile?.areas_of_expertise && data.developer_profile.areas_of_expertise.length > 0 && (
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                <Target className="h-4 w-4 text-red-500" />
                Specific Experience
              </h3>
              <ul className="grid gap-2">
                {data.developer_profile.areas_of_expertise.slice(0, 5).map((area, idx) => (
                  <li key={idx} className="flex items-start gap-2 p-2 rounded bg-gray-50 dark:bg-gray-800/50">
                    <span className="text-red-500 mt-0.5">•</span>
                    <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{area}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Work Culture Insights */}
      {data.developer_profile?.work_patterns && (
        <Card className="border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-900/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              <CardTitle className="text-xl">Team Culture & Working Style</CardTitle>
            </div>
            <CardDescription>What you can expect from this role</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.developer_profile.work_patterns.commit_frequency && (
              <JobPostingCard 
                label="Work Pace" 
                value={data.developer_profile.work_patterns.commit_frequency}
                icon={Clock}
              />
            )}
            {data.developer_profile.work_patterns.work_hours && (
              <JobPostingCard 
                label="Work Schedule Insights" 
                value={data.developer_profile.work_patterns.work_hours}
                icon={Clock}
              />
            )}
          </CardContent>
        </Card>
      )}

      {/* Team's Technology Stack */}
      {data.repo_summary?.tech_stack && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Technology Stack</CardTitle>
            <CardDescription>Technologies you&apos;ll work with</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
              {data.repo_summary.tech_stack}
            </p>
          </CardContent>
        </Card>
      )}

      {/* What We're Improving */}
      {data.recommendations && Object.keys(data.recommendations).length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Lightbulb className="h-6 w-6 text-amber-600 dark:text-amber-400" />
              <CardTitle className="text-xl">Growth Opportunities</CardTitle>
            </div>
            <CardDescription>
              Areas where you can make an immediate impact
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(data.recommendations).map(([key, value]) => (
              value && (
                <div key={key} className="p-4 rounded-lg bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-800">
                  <p className="text-sm font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wide mb-2">
                    {key.replace(/_/g, ' ')}
                  </p>
                  <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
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

export function HRSmartReportRenderer({ content }: { content: string }) {
  const parsedData = tryParseJSON(content)
  
  if (parsedData) {
    return <HRReportView data={parsedData} />
  }
  
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert">
      <p className="text-amber-600 dark:text-amber-400 font-semibold mb-4">
        ⚠️ Unable to parse analysis data. Showing raw output:
      </p>
      <pre className="whitespace-pre-wrap text-sm">{content}</pre>
    </div>
  )
}
