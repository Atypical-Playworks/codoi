/**
 * Smart Roadmap Display Component
 * 
 * Don Norman Principles:
 * 1. Progressive Disclosure: Show summary first, details on demand
 * 2. Visual Hierarchy: Timeline structure mirrors mental model
 * 3. Actionable: Each milestone has clear success metrics
 * 4. Feedback: Progress can be tracked visually
 */

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { 
  Target,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BookOpen,
  Zap
} from "lucide-react"

interface Milestone {
  task: string
  resources: string[]
  success_metric: string
}

interface MonthPlan {
  focus: string
  milestones: Milestone[]
}

interface GrowthArea {
  area: string
  why: string
  current_level: string
}

interface RoadmapData {
  summary: string
  strengths?: string[]
  growth_areas?: GrowthArea[]
  roadmap: {
    month_1: MonthPlan
    month_2: MonthPlan
    month_3: MonthPlan
  }
  next_steps?: string[]
}

function tryParseRoadmapJSON(content: string): RoadmapData | null {
  try {
    const cleaned = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    return JSON.parse(cleaned)
  } catch {
    return null
  }
}

function MonthCard({ month, plan, index }: { month: string; plan: MonthPlan; index: number }) {
  const colors = [
    { bg: "bg-blue-50 dark:bg-blue-900/20", border: "border-blue-300 dark:border-blue-700", icon: "text-blue-600 dark:text-blue-400" },
    { bg: "bg-purple-50 dark:bg-purple-900/20", border: "border-purple-300 dark:border-purple-700", icon: "text-purple-600 dark:text-purple-400" },
    { bg: "bg-emerald-50 dark:bg-emerald-900/20", border: "border-emerald-300 dark:border-emerald-700", icon: "text-emerald-600 dark:text-emerald-400" },
  ]
  
  const color = colors[index] || colors[0]

  return (
    <Card className={`${color.border} ${color.bg}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <span className={`flex items-center justify-center w-8 h-8 rounded-full bg-white dark:bg-gray-900 ${color.icon} font-bold text-sm`}>
              {index + 1}
            </span>
            {month}
          </CardTitle>
        </div>
        <CardDescription className="text-base font-semibold mt-2">
          🎯 {plan.focus}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {plan.milestones.map((milestone, idx) => (
          <div key={idx} className="p-4 bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 space-y-3">
            <div className="flex items-start gap-2">
              <Target className={`h-4 w-4 mt-0.5 flex-shrink-0 ${color.icon}`} />
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {milestone.task}
              </p>
            </div>
            
            {milestone.resources && milestone.resources.length > 0 && (
              <div className="flex items-start gap-2 text-xs">
                <BookOpen className="h-3 w-3 mt-0.5 text-gray-500" />
                <div className="flex-1">
                  <p className="text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Resources</p>
                  <ul className="space-y-1">
                    {milestone.resources.map((resource, ridx) => (
                      <li key={ridx} className="text-gray-700 dark:text-gray-300">• {resource}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            
            {milestone.success_metric && (
              <div className="flex items-start gap-2 p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded">
                <CheckCircle2 className="h-3 w-3 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <div className="flex-1">
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">Success Metric</p>
                  <p className="text-xs text-gray-700 dark:text-gray-300">{milestone.success_metric}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export function SmartRoadmapView({ data }: { data: RoadmapData }) {
  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="border-indigo-300 dark:border-indigo-700 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/10 dark:to-purple-900/10">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-full">
              <Sparkles className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <CardTitle className="text-xl">Your Personalized 90-Day Roadmap</CardTitle>
              <CardDescription>Generated from your actual codebase analysis</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-base text-gray-700 dark:text-gray-300 leading-relaxed">
            {data.summary}
          </p>
        </CardContent>
      </Card>

      {/* Current Strengths */}
      {data.strengths && data.strengths.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-500" />
              <CardTitle className="text-lg">Current Strengths</CardTitle>
            </div>
            <CardDescription>What you&apos;re already good at (detected from your code)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {data.strengths.map((strength, idx) => (
                <Badge key={idx} variant="outline" className="text-sm py-1 px-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700">
                  ✓ {strength}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Growth Areas */}
      {data.growth_areas && data.growth_areas.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-amber-500" />
              <CardTitle className="text-lg">Growth Opportunities</CardTitle>
            </div>
            <CardDescription>Areas to focus on based on codebase analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.growth_areas.map((area, idx) => (
              <div key={idx} className="p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <p className="font-semibold text-amber-900 dark:text-amber-200 mb-1">{area.area}</p>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">{area.why}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Current Level: <span className="font-mono">{area.current_level}</span>
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 90-Day Timeline */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <ArrowRight className="h-5 w-5 text-gray-500" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">90-Day Learning Path</h2>
        </div>
        
        <div className="grid gap-4 md:grid-cols-3">
          <MonthCard month="Month 1" plan={data.roadmap.month_1} index={0} />
          <MonthCard month="Month 2" plan={data.roadmap.month_2} index={1} />
          <MonthCard month="Month 3" plan={data.roadmap.month_3} index={2} />
        </div>
      </div>

      {/* Next Steps */}
      {data.next_steps && data.next_steps.length > 0 && (
        <Card className="border-green-300 dark:border-green-700 bg-green-50/50 dark:bg-green-900/10">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-600 dark:text-green-400" />
              <CardTitle className="text-lg">Start This Week</CardTitle>
            </div>
            <CardDescription>Immediate actions you can take</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {data.next_steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2 p-3 bg-white dark:bg-gray-900 rounded-lg border border-green-200 dark:border-green-800">
                  <span className="text-green-600 dark:text-green-400 font-bold">{idx + 1}.</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{step}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export function SmartRoadmapRenderer({ content }: { content: string | null }) {
  if (!content) {
    return (
      <div className="p-8 text-center text-gray-500 dark:text-gray-400">
        <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
        <p>Roadmap generation in progress...</p>
      </div>
    )
  }

  const parsedData = tryParseRoadmapJSON(content)
  
  if (parsedData) {
    return <SmartRoadmapView data={parsedData} />
  }
  
  // Fallback for non-JSON content
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert">
      <pre className="whitespace-pre-wrap text-sm">{content}</pre>
    </div>
  )
}
