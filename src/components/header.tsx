/**
 * Header Component - Jony Ive + Dieter Rams + Luke Wroblewski
 * 
 * JONY IVE: Clean, minimal, focused on content
 * DIETER RAMS: Unobtrusive, as little design as possible
 * LUKE WROBLEWSKI: Touch-friendly, clear hierarchy
 */

import Link from "next/link";
import Image from "next/image";

export function Header() {
  return (
    <header className="sticky top-0 z-50 glass-effect border-b backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <Link 
            href="/" 
            className="flex items-center gap-3 sm:gap-4 group touch-target"
          >
            {/* Logo and Brand - Hero Element */}
            <div className="relative">
              {/* Glow effect for logo */}
              <div className="absolute inset-0 bg-primary/20 rounded-2xl blur-xl scale-110" />
              <div className="relative flex-shrink-0 p-1.5 sm:p-2 bg-gradient-to-br from-primary/10 to-transparent rounded-2xl backdrop-blur-sm">
                <Image
                  src="/images/logo/logo.png"
                  alt="Codoi Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 sm:h-12 sm:w-12"
                  priority
                />
              </div>
            </div>
            
            {/* Brand Name and Tagline */}
            <div className="flex flex-col">
              <span className="text-2xl sm:text-3xl font-bold font-headline bg-gradient-to-r from-white via-white to-primary bg-clip-text text-transparent drop-shadow-2xl">
                Codoi
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70 font-medium">
                AI-Powered Insights
              </span>
            </div>
          </Link>
          
          {/* Future: Add navigation items here */}
        </div>
      </div>
    </header>
  );
}
