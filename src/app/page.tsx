/**
 * codoi - Home Page
 *
 * GIL HUYBRECHT Principles:
 * 1. Emotion leads to action without friction
 * 2. Split-screen: Desire (left) + Action (right) in one view
 * 3. The "sacred moment" of interaction is immediately visible
 * 4. Microinteractions delight at every touch
 *
 * JONY IVE Principles:
 * 1. Form follows function - CTA is the hero
 * 2. Clarity through depth and materials
 * 3. Every detail serves a purpose
 * 4. Simplicity is sophistication
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  GitBranch,
  Users,
  Code2,
  Sparkles,
  ArrowRight,
  Zap,
  TrendingUp,
  Heart,
} from "lucide-react";

export default function Home() {
  const [repoUrl, setRepoUrl] = useState("");
  const [timePeriod, setTimePeriod] = useState("1year");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL");
      return;
    }

    setIsLoading(true);

    try {
      router.push(
        `/analysis?repoUrl=${encodeURIComponent(
          repoUrl.trim()
        )}&timePeriod=${timePeriod}`
      );
    } catch (err) {
      console.error("Navigation error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred. Please try again."
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative bg-gradient-to-br from-background via-background to-muted/20">
      {/* Gil Huybrecht: Ambient Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow delay-1000" />
        <div className="absolute top-1/3 right-1/3 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow delay-2000" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1400px]">
        {/* SPLIT-SCREEN HERO - Gil Huybrecht: Emotion + Action in ONE view */}
        <section className="min-h-screen flex items-center py-8 sm:py-12 lg:py-16">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 sm:gap-10 lg:gap-16 items-center w-full">
            {/* LEFT: Emotional Hook - Gil Huybrecht: Create desire */}
            <div className="space-y-5 sm:space-y-6 lg:space-y-8 text-center lg:text-left order-1 animate-in fade-in slide-in-from-left duration-700">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 shadow-lg">
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                <span className="text-sm font-medium text-primary">
                  Human insights. AI precision.
                </span>
              </div>

              {/* Headline */}
              <div className="space-y-3 sm:space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.1]">
                  Understand the
                  <span className="block mt-2 bg-gradient-to-r from-primary via-blue-600 to-purple-600 bg-clip-text text-transparent animate-gradient">
                    Human Behind the Code
                  </span>
                </h1>

                <p className="text-base sm:text-lg lg:text-xl xl:text-2xl text-muted-foreground leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  Beyond commits. Beyond metrics.
                  <br />
                  <span className="text-foreground font-semibold">
                    See who developers truly are
                  </span>{" "}
                  — through their work.
                </p>
              </div>

              {/* Value Props - Luke Wroblewski: Quick scannable benefits */}
              <div className="flex flex-wrap justify-center lg:justify-start gap-3 sm:gap-4 pt-1 sm:pt-2">
                {[
                  {
                    icon: Zap,
                    label: "Instant Clarity",
                    color: "text-amber-500",
                  },
                  { icon: Sparkles, label: "AI-Driven", color: "text-primary" },
                  { icon: Heart, label: "Human-First", color: "text-rose-500" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2.5 sm:py-3.5 rounded-xl bg-background/90 backdrop-blur-sm border border-border/50 hover:border-primary/40 hover:bg-background transition-all duration-300 hover:scale-105 cursor-default shadow-md hover:shadow-lg"
                  >
                    <div
                      className={`p-1.5 sm:p-2 rounded-lg bg-muted/50 ${item.color}`}
                    >
                      <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <span className="font-medium text-xs sm:text-sm">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: The Sacred Moment - Jony Ive: Functional beauty */}
            <div className="order-2 animate-in fade-in slide-in-from-right duration-700 delay-200">
              <div className="relative max-w-lg mx-auto lg:mx-0 lg:ml-auto">
                {/* Glow effect - Gil Huybrecht: Attention magnet */}
                <div
                  className={`
                  absolute inset-0 bg-gradient-to-r from-primary/20 via-blue-500/20 to-purple-500/20 rounded-3xl blur-3xl
                  transition-opacity duration-700
                  ${isFocused ? "opacity-100 scale-105" : "opacity-60"}
                `}
                />

                {/* Main Card */}
                <Card
                  className={`
                  relative bg-card/90 backdrop-blur-xl rounded-3xl border-2 shadow-2xl
                  transition-all duration-500
                  ${
                    isFocused
                      ? "border-primary/50 scale-[1.01] shadow-3xl"
                      : "border-border/50"
                  }
                `}
                >
                  <CardContent className="p-6 sm:p-8 lg:p-10 space-y-5 sm:space-y-6">
                    {/* Header */}
                    <div className="space-y-3 sm:space-y-4">
                      {/* Logo and Brand - Hero Element */}
                      <div className="flex items-center gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-border/30">
                        <div className="relative">
                          {/* Glow effect for logo */}
                          <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl scale-110 animate-pulse-slow" />
                          <div className="relative animate-float flex-shrink-0 p-2 sm:p-2.5 bg-gradient-to-br from-primary/10 to-transparent rounded-2xl backdrop-blur-sm">
                            <Image
                              src="/images/logo/logo.png"
                              alt="Codoi Logo"
                              width={48}
                              height={48}
                              className="h-12 w-12 sm:h-14 sm:w-14"
                              priority
                            />
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-3xl sm:text-4xl font-bold font-headline bg-gradient-to-r from-white via-white to-primary bg-clip-text text-transparent drop-shadow-2xl">
                            Codoi
                          </span>
                          <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70 font-medium mt-1">
                            AI-Powered Insights
                          </span>
                        </div>
                      </div>
                    </div>

                    <form
                      onSubmit={handleSubmit}
                      className="space-y-4 sm:space-y-5"
                    >
                      {/* Repository URL Input */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <GitBranch className="h-4 w-4" />
                          <span>Repository to analyze</span>
                        </div>
                        <div className="relative group">
                          <Input
                            type="text"
                            placeholder="github.com/username/amazing-project"
                            value={repoUrl}
                            onChange={(e) => setRepoUrl(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            disabled={isLoading}
                            className="h-14 text-base px-5 border-2 transition-all duration-300 focus:scale-[1.005] focus:shadow-xl touch-target rounded-xl"
                            required
                          />
                          {/* Animated underline */}
                          <div
                            className={`
                            absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary via-blue-500 to-purple-500 rounded-full
                            transition-all duration-500
                            ${isFocused ? "w-full" : "w-0"}
                          `}
                          />
                        </div>
                      </div>

                      {/* Time Period Selector */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                          <Code2 className="h-4 w-4" />
                          <span>Time range</span>
                        </div>
                        <Select
                          value={timePeriod}
                          onValueChange={setTimePeriod}
                          disabled={isLoading}
                        >
                          <SelectTrigger className="h-14 text-base border-2 transition-all duration-300 hover:border-primary/40 rounded-xl">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="6months">
                              Last 6 months
                            </SelectItem>
                            <SelectItem value="1year">
                              Last year — Recommended
                            </SelectItem>
                            <SelectItem value="2years">Last 2 years</SelectItem>
                            <SelectItem value="all">All time</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Error State */}
                      {error && (
                        <div className="p-4 rounded-xl bg-destructive/10 border-2 border-destructive/20 animate-in fade-in slide-in-from-top-2 duration-300">
                          <p className="text-sm text-destructive font-medium text-center">
                            {error}
                          </p>
                        </div>
                      )}

                      {/* CTA Button */}
                      <div className="pt-1 sm:pt-2">
                        <Button
                          type="submit"
                          disabled={isLoading}
                          size="lg"
                          className="
                            w-full h-14 sm:h-16 text-sm sm:text-base font-semibold
                            relative overflow-hidden group/btn
                            transition-all duration-500
                            hover:scale-[1.01] hover:shadow-2xl
                            disabled:scale-100 touch-target rounded-xl
                          "
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-primary via-blue-600 to-purple-600 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500" />

                          <span className="relative flex items-center justify-center gap-2 sm:gap-3">
                            {isLoading ? (
                              <>
                                <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Reading your code...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 group-hover/btn:scale-110 transition-transform" />
                                <span>Reveal Insights</span>
                                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover/btn:translate-x-1 duration-300" />
                              </>
                            )}
                          </span>
                        </Button>
                      </div>

                      {/* Trust Message */}
                      <p className="text-center text-xs sm:text-sm text-muted-foreground flex items-center justify-center gap-2 pt-1 sm:pt-2">
                        <Heart className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-rose-500 animate-pulse-slow" />
                        <span>Free. No sign-up. Privacy first.</span>
                      </p>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* THREE PERSPECTIVES - Gil Huybrecht: Tell a story, don't list features */}
        <section className="py-8 sm:py-12 lg:py-16 border-t border-border/30">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-8 sm:mb-10 lg:mb-12 space-y-3 sm:space-y-4 animate-in fade-in slide-in-from-bottom duration-1000 delay-500">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent px-4">
                Three Perspectives.
                <br />
                Complete Understanding.
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed px-4">
                Every repository reveals who a developer is. We show you through
                the right lens.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 px-4 sm:px-0">
              {[
                {
                  icon: Users,
                  color: "from-red-500/20 to-orange-500/20",
                  borderColor: "border-red-500/30 hover:border-red-500/50",
                  iconColor: "text-red-600 dark:text-red-400",
                  iconBg: "bg-red-500/10",
                  title: "For Recruiters",
                  subtitle: "Human Perspective",
                  description:
                    "See people, not résumés. Understand collaboration style, cultural alignment, and proven expertise.",
                  features: [
                    "Cultural fit signals",
                    "Verified skill depth",
                    "Team compatibility",
                  ],
                },
                {
                  icon: Code2,
                  color: "from-blue-500/20 to-cyan-500/20",
                  borderColor: "border-blue-500/30 hover:border-blue-500/50",
                  iconColor: "text-blue-600 dark:text-blue-400",
                  iconBg: "bg-blue-500/10",
                  title: "For Engineers",
                  subtitle: "Technical Perspective",
                  description:
                    "Know what lies beneath. Architecture decisions, patterns practiced, and quality sustained.",
                  features: [
                    "Design patterns used",
                    "Code health metrics",
                    "Technical decisions",
                  ],
                },
                {
                  icon: TrendingUp,
                  color: "from-emerald-500/20 to-teal-500/20",
                  borderColor:
                    "border-emerald-500/30 hover:border-emerald-500/50",
                  iconColor: "text-emerald-600 dark:text-emerald-400",
                  iconBg: "bg-emerald-500/10",
                  title: "For Developers",
                  subtitle: "Growth Perspective",
                  description:
                    "Your personalized path forward. AI-crafted roadmap based on real gaps in your work.",
                  features: [
                    "90-day action plan",
                    "Curated resources",
                    "Measurable milestones",
                  ],
                },
              ].map((feature, idx) => (
                <Card
                  key={idx}
                  className={`
                  group
                  border-2 ${feature.borderColor}
                  transition-all duration-700
                  hover:scale-[1.02] hover:shadow-2xl
                  cursor-default
                  animate-in fade-in slide-in-from-bottom
                  relative overflow-hidden
                  bg-card/50 backdrop-blur-sm
                `}
                  style={{ animationDelay: `${600 + idx * 150}ms` }}
                >
                  {/* Subtle gradient overlay */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-100 transition-opacity duration-700`}
                  />

                  <CardContent className="relative z-10 p-6 sm:p-7 lg:p-8 space-y-4 sm:space-y-5">
                    {/* Icon with personality */}
                    <div
                      className={`inline-flex p-3.5 sm:p-4 rounded-2xl ${feature.iconBg} group-hover:scale-110 transition-transform duration-500 shadow-md`}
                    >
                      <feature.icon
                        className={`h-8 w-8 sm:h-9 sm:w-9 ${feature.iconColor}`}
                      />
                    </div>

                    <div className="space-y-2.5 sm:space-y-3">
                      <div>
                        <div className="text-[10px] sm:text-xs font-bold text-muted-foreground uppercase tracking-[0.15em] mb-1.5 sm:mb-2">
                          {feature.subtitle}
                        </div>
                        <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold font-headline">
                          {feature.title}
                        </h3>
                      </div>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>

                    {/* Feature list with microinteractions */}
                    <ul className="space-y-2 sm:space-y-2.5 pt-4 sm:pt-5 border-t border-border/50">
                      {feature.features.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-center gap-3 text-sm group/item"
                        >
                          <div
                            className={`h-2 w-2 rounded-full ${feature.iconColor.replace(
                              "text-",
                              "bg-"
                            )} group-hover/item:scale-150 transition-transform duration-300`}
                          />
                          <span className="group-hover/item:translate-x-1 transition-transform duration-300">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Mission Statement - Trust Message */}
            <div className="mt-12 sm:mt-16 lg:mt-20 text-center space-y-6 sm:space-y-8 px-4">
              <div className="space-y-3 sm:space-y-4">
                <p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
                  Every insight extracted from{" "}
                  <em className="not-italic font-semibold text-foreground">
                    real commits
                  </em>
                  .
                  <br />
                  No assumptions. No templates. Just truth, revealed through AI.
                </p>
              </div>

              {/* Trust Indicators */}
              <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-8 text-sm text-muted-foreground pt-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="font-medium">Instant analysis</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse delay-100" />
                  <span className="font-medium">Forever free</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse delay-200" />
                  <span className="font-medium">Privacy respected</span>
                </div>
              </div>
            </div>

            {/* FOOTER - Gil Huybrecht: Integrated, not isolated */}
            <footer className="mt-16 sm:mt-20 lg:mt-24 pt-12 sm:pt-16 border-t border-border/30 text-center space-y-4 px-4">
              <div className="space-y-2.5 lg:space-y-3 max-w-xl mx-auto">
                <p className="text-xs sm:text-sm font-semibold text-muted-foreground tracking-wide">
                  Built for those who need it. By someone who did.
                </p>

                {/* Creator's Vision - Subtle detail */}
                <p className="text-xs text-muted-foreground/60 italic leading-relaxed">
                  I built this to discover what I needed to improve before
                  contributing to open source, and to understand how other
                  developers bring their projects to life.
                </p>

                <p className="text-xs sm:text-sm text-muted-foreground/70 leading-relaxed pt-2">
                  © Codoi — A project by{" "}
                  <a
                    href="https://github.com/Atypical-Playworks"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-primary transition-colors duration-300 font-medium underline decoration-transparent hover:decoration-primary underline-offset-4"
                  >
                    Atypical-Playworks
                  </a>
                  {" • "}
                  Developed by{" "}
                  <a
                    href="https://github.com/Milumon"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-primary transition-colors duration-300 font-medium underline decoration-transparent hover:decoration-primary underline-offset-4"
                  >
                    Milumon
                  </a>
                </p>
              </div>
            </footer>
          </div>
        </section>
      </div>
    </div>
  );
}
