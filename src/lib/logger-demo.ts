/**
 * Logger Visual Demo
 * 
 * Run this file to see the beautiful log output in development:
 * npx tsx src/lib/logger-demo.ts
 */

import { logger } from './logger';

console.log('\n🎨 Logger Visual Demo - Development Mode\n');
console.log('='.repeat(60));
console.log('\n');

// =====================================
// 1. INFO LOGS - Business Events
// Sarah Doody: "Tell users what's happening, not what the system is doing"
// =====================================
console.log('📘 INFO Logs (Business Events):');
console.log('-'.repeat(60));

logger.info('🚀 Starting your code analysis journey', {
  repoUrl: 'https://github.com/Milumon/codeinsights',
  timePeriod: '1year',
  userId: 'user-123',
});

logger.info('✅ Connected to GitHub successfully', {
  endpoint: '/repos/Milumon/codeinsights',
  statusCode: 200,
  durationMs: 245,
});

logger.info('🎉 Analysis complete! Here\'s what we found', {
  analysisId: 'abc-123-def',
  commits: 150,
  files: 45,
  lines: 12450,
});

console.log('\n');

// =====================================
// 2. DEBUG LOGS - Development Details
// Jesse James Garrett: "Reveal the system's state in human terms"
// =====================================
console.log('🔍 DEBUG Logs (Development Details):');
console.log('-'.repeat(60));

logger.debug('📡 Fetching your commit history from GitHub', {
  owner: 'Milumon',
  repo: 'codeinsights',
  since: '2024-10-26',
});

logger.debug('🗂️  Exploring your project structure', {
  totalFiles: 45,
  extensions: ['ts', 'tsx', 'json', 'md'],
  ignored: 12,
});

logger.debug('🔄 Found previous analysis. Using cached results to save time', {
  key: 'analysis:abc-123',
  ttl: 300,
  hitRate: 0.85,
});

console.log('\n');

// =====================================
// 3. WARN LOGS - Non-Critical Issues
// Adam Silver: "Warnings should guide, not alarm"
// =====================================
console.log('⚠️  WARN Logs (Non-Critical Issues):');
console.log('-'.repeat(60));

logger.warn('⏰ Heads up: GitHub API rate limit is getting low', {
  remaining: 50,
  limit: 5000,
  resetAt: new Date(Date.now() + 3600000).toISOString(),
});

logger.warn('🐌 This database query took longer than expected', {
  query: 'findAnalyses',
  durationMs: 1250,
  threshold: 1000,
});

logger.warn('📦 Response payload is larger than recommended', {
  route: '/api/analysis',
  sizeBytes: 2097152, // 2MB
  maxSize: 1048576, // 1MB
});

console.log('\n');

// =====================================
// 4. ERROR LOGS - Critical Failures
// Sarah Doody: "Errors should be actionable, not cryptic"
// =====================================
console.log('❌ ERROR Logs (Critical Failures):');
console.log('-'.repeat(60));

// Simple error
logger.error('⚡ Unable to reach the database. Retrying...', undefined, {
  host: 'firebase.googleapis.com',
  retries: 3,
});

// Error with Error object
try {
  // Simulate a function call that throws
  const data: any = null;
  data.commits.forEach(() => {}); // Will throw TypeError
} catch (error) {
  logger.error('💥 Oops! We hit a snag while processing commits', error, {
    repoUrl: 'https://github.com/user/repo',
    commitCount: 0,
  });
}

// Error with custom context
class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

try {
  throw new ValidationError('Repository URL is invalid');
} catch (error) {
  logger.error('🔍 This doesn\'t look like a valid GitHub URL', error, {
    field: 'repoUrl',
    value: 'not-a-url',
    expected: 'https://github.com/owner/repo',
  });
}

console.log('\n');

// =====================================
// 5. CHILD LOGGER - Persistent Context
// Sarah Drasner (DX): "Make the journey visible"
// =====================================
console.log('👶 Child Logger (Persistent Context):');
console.log('-'.repeat(60));

const analysisLogger = logger.child({
  analysisId: 'xyz-789',
  repoUrl: 'https://github.com/vercel/next.js',
});

analysisLogger.info('🎬 Let\'s analyze your codebase step by step');
analysisLogger.debug('📊 Step 1: Gathering repository metadata');
analysisLogger.debug('📝 Step 2: Reading through your commit history');
analysisLogger.debug('🔍 Step 3: Identifying technologies and patterns');
analysisLogger.info('✨ All done! Your insights are ready', {
  totalDuration: 3456,
  phases: 3,
});

console.log('\n');

// =====================================
// 6. COMPLEX CONTEXT - Various Types
// Jesse James Garrett: "Data with meaning, not just numbers"
// =====================================
console.log('🎯 Complex Context (Various Types):');
console.log('-'.repeat(60));

logger.info('🎊 Great news! Analysis results look solid', {
  success: true,
  count: 42,
  percentage: 95.5,
  tags: ['typescript', 'react', 'nextjs'],
  metadata: { version: '1.0.0', build: 123 },
  nullable: null,
  empty: undefined,
});

console.log('\n');
console.log('='.repeat(60));
console.log('\n✨ Demo complete! Check the colorized output above.\n');
