/**
 * Analysis Form Component
 * 
 * Design Principles Applied:
 * 
 * DON NORMAN:
 * - Clear affordances: Button states, input feedback
 * - Error prevention: Validation before submission
 * - Visibility: Clear labels and helper text
 * 
 * DIETER RAMS:
 * - Less but better: Minimal form fields
 * - Honest: Real validation, clear errors
 * - Long-lasting: Timeless design
 * 
 * ETHAN MARCOTTE:
 * - Responsive layout: Stacks on mobile
 * - Flexible inputs: Scales appropriately
 * - Touch-friendly: Large hit areas
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Github, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function AnalysisForm() {
  const [repoUrl, setRepoUrl] = useState("");
  const [timePeriod, setTimePeriod] = useState("1year");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const router = useRouter();

  const validateGitHubUrl = (url: string): boolean => {
    if (!url.trim()) return false;
    const githubRepoPattern = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/]+)\/([^/]+)\/?$/;
    return githubRepoPattern.test(url.trim());
  };

  const handleUrlChange = (value: string) => {
    setRepoUrl(value);
    setError(null);
    
    if (value.trim()) {
      const valid = validateGitHubUrl(value);
      setIsValid(valid);
      if (!valid) {
        setError("Must be a valid GitHub repository URL");
      }
    } else {
      setIsValid(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL");
      return;
    }

    if (!validateGitHubUrl(repoUrl)) {
      setError("Please enter a valid GitHub repository URL (e.g., github.com/user/repo)");
      return;
    }

    setIsLoading(true);

    try {
      // Navigate to analysis page with URL params
      router.push(`/analysis?repoUrl=${encodeURIComponent(repoUrl.trim())}&timePeriod=${timePeriod}`);
    } catch (err) {
      console.error("Navigation error:", err);
      setError(err instanceof Error ? err.message : "An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Repository URL Input - Don Norman: Clear affordances */}
      <div className="space-y-2">
        <Label htmlFor="repo-url" className="text-base font-medium">
          GitHub Repository
        </Label>
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <Github className="h-5 w-5" />
          </div>
          <Input
            id="repo-url"
            type="text"
            placeholder="github.com/user/repository"
            value={repoUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            disabled={isLoading}
            className={cn(
              "pl-10 pr-10 h-12 text-base transition-all",
              isValid === true && "border-green-500 focus-visible:ring-green-500",
              isValid === false && "border-destructive focus-visible:ring-destructive"
            )}
            aria-invalid={isValid === false}
            aria-describedby={error ? "url-error" : undefined}
          />
          {/* Validation indicator - Dieter Rams: Honest feedback */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isValid === true && <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-500" />}
            {isValid === false && <AlertCircle className="h-5 w-5 text-destructive" />}
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          Example: github.com/facebook/react
        </p>
      </div>

      {/* Time Period Selector - Ethan Marcotte: Responsive */}
      <div className="space-y-2">
        <Label htmlFor="time-period" className="text-base font-medium">
          Analysis Period
        </Label>
        <Select value={timePeriod} onValueChange={setTimePeriod} disabled={isLoading}>
          <SelectTrigger id="time-period" className="h-12 text-base">
            <SelectValue placeholder="Select time period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="6months">Last 6 months</SelectItem>
            <SelectItem value="1year">Last year (recommended)</SelectItem>
            <SelectItem value="2years">Last 2 years</SelectItem>
            <SelectItem value="all">All time</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">
          Longer periods provide more comprehensive insights
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div
          id="url-error"
          className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20 animate-in fade-in slide-in-from-top-1"
          role="alert"
        >
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Submit Button - Don Norman: Clear action */}
      <Button
        type="submit"
        disabled={isLoading || isValid === false || !repoUrl.trim()}
        size="lg"
        className="w-full h-12 text-base font-semibold"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Analyzing Repository...
          </>
        ) : (
          <>
            <Github className="mr-2 h-5 w-5" />
            Analyze Repository
          </>
        )}
      </Button>

      {/* Info text - Dieter Rams: Understandable */}
      <p className="text-xs text-center text-muted-foreground">
        Analysis typically completes in 30-60 seconds
      </p>
    </form>
  );
}
