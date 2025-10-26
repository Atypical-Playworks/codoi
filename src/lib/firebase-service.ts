import { db } from './firebase'
import { collection, doc, getDoc, setDoc, updateDoc, query, where, orderBy, limit, getDocs, writeBatch } from 'firebase/firestore'
import { logger } from './logger'

export type AnalysisStep = 'fetch' | 'commits' | 'structure' | 'tech' | 'ai' | 'roadmap';

export interface AnalysisData {
  githubUsername: string
  repositoryUrl: string
  timePeriod: string
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'obsolete'
  currentStep?: AnalysisStep
  completedSteps?: AnalysisStep[]
  totalCommits?: number
  dateRangeStart?: string
  dateRangeEnd?: string
  results?: Record<string, unknown>
  errorMessage?: string
  createdAt: Date
  updatedAt: Date
}

export interface CommitData {
  analysisId: string
  sha: string
  message: string
  authorName: string
  authorEmail: string
  commitDate: string
  filesChanged: number
  additions: number
  deletions: number
  rawData?: Record<string, unknown>
}

export class FirebaseService {
  // Analysis operations
  static async createAnalysis(data: Omit<AnalysisData, 'id' | 'status' | 'createdAt' | 'updatedAt'>) {
    try {
      const docRef = doc(collection(db, 'analyses'))
      const analysisData = {
        ...data,
        id: docRef.id,
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      await setDoc(docRef, analysisData)
      logger.info('✨ New analysis created and saved', { analysisId: docRef.id, repoUrl: data.repositoryUrl });
      
      return analysisData
    } catch (error) {
      logger.error('⚡ Failed to save analysis to database', error, { repoUrl: data.repositoryUrl })
      throw error
    }
  }

  static async getAnalysis(id: string): Promise<(AnalysisData & { id: string }) | null> {
    const docRef = doc(db, 'analyses', id)
    const docSnap = await getDoc(docRef)
    
    if (!docSnap.exists()) {
      return null
    }
    
    const data = docSnap.data() as AnalysisData
    
    // Uncle Bob: "Guard against obsolete data"
    // Don't return analyses that have been invalidated
    if (data.status === 'obsolete') {
      logger.warn('⚠️  Skipping outdated analysis (marked as obsolete)', { analysisId: id, status: data.status })
      return null
    }
    
    return { id: docSnap.id, ...data } as (AnalysisData & { id: string })
  }

  static async updateAnalysisStatus(id: string, status: AnalysisData['status'], additionalData?: Partial<AnalysisData>) {
    try {
      const updateData: Record<string, unknown> = {
        status,
        updatedAt: new Date(),
      }
      
      // Only add defined fields from additionalData
      if (additionalData) {
        Object.entries(additionalData).forEach(([key, value]) => {
          if (value !== undefined) {
            updateData[key] = value
          }
        })
      }
      
      await updateDoc(doc(db, 'analyses', id), updateData)
      logger.debug('📝 Analysis status updated', { analysisId: id, status });
    } catch (error) {
      logger.error('⚡ Couldn\'t update analysis status', error, { analysisId: id, status })
      throw error
    }
  }

  // Update analysis progress with granular step tracking
  static async updateAnalysisStep(id: string, step: AnalysisStep) {
    try {
      // Get current analysis to append to completedSteps
      const analysis = await this.getAnalysis(id);
      const completedSteps = (analysis?.completedSteps as AnalysisStep[]) || [];
      
      // Add previous step to completedSteps if we're moving forward
      if (analysis?.currentStep && !completedSteps.includes(analysis.currentStep)) {
        completedSteps.push(analysis.currentStep);
      }
      
      const updateData = {
        currentStep: step,
        completedSteps,
        status: 'processing' as const,
        updatedAt: new Date(),
      }
      
      await updateDoc(doc(db, 'analyses', id), updateData)
      logger.debug(`🔄 Moving to next step: ${step}`, { analysisId: id, step });
    } catch (error) {
      logger.error('⚡ Couldn\'t advance to next analysis step', error, { analysisId: id, step })
      throw error
    }
  }

  static async checkExistingAnalysis(repoUrl: string, timePeriod: string) {
    try {
      // Uncle Bob: "Filter at the source, not after retrieval"
      // Only get completed analyses that are NOT obsolete
      const q = query(
        collection(db, 'analyses'),
        where('repositoryUrl', '==', repoUrl),
        where('timePeriod', '==', timePeriod),
        where('status', '==', 'completed'),
        orderBy('createdAt', 'desc'),
        limit(1)
      )

      const querySnapshot = await getDocs(q)
      
      if (querySnapshot.empty) {
        return null
      }

      const doc = querySnapshot.docs[0]
      const analysisData = doc.data()
      
      // Uncle Bob: "Defense in depth" - double-check it's not obsolete
      // This handles race conditions where status changed between query and read
      if (analysisData.status === 'obsolete') {
        logger.warn('⚠️  Skipping outdated analysis (marked as obsolete)', { 
          analysisId: doc.id, 
          status: analysisData.status 
        });
        return null
      }
      
      const result = { id: doc.id, ...analysisData }
      logger.debug('🔄 Found previous analysis. Using cached results to save time', { analysisId: result.id, repoUrl, timePeriod });
      return result
    } catch (error) {
      logger.error('⚡ Couldn\'t check for existing analysis', error, { repoUrl, timePeriod })
      return null
    }
  }

  // Check if there's an analysis currently in progress (pending or processing)
  static async checkInProgressAnalysis(repoUrl: string, timePeriod: string) {
    try {
      const q = query(
        collection(db, 'analyses'),
        where('repositoryUrl', '==', repoUrl),
        where('timePeriod', '==', timePeriod),
        where('status', 'in', ['pending', 'processing']),
        orderBy('createdAt', 'desc'),
        limit(1)
      )

      const querySnapshot = await getDocs(q)
      
      if (querySnapshot.empty) {
        return null
      }

      const analysisData = querySnapshot.docs[0].data()
      const result = { id: querySnapshot.docs[0].id, ...analysisData }
      
      logger.debug('Found in-progress analysis', { analysisId: result.id, repoUrl, timePeriod, status: analysisData.status });
      return result
    } catch (error) {
      logger.error('Failed to check in-progress analysis', error, { repoUrl, timePeriod })
      return null
    }
  }

  // Robert C. Martin: Single Responsibility - function does ONE thing: mark analysis as obsolete
  static async invalidateAnalysis(analysisId: string) {
    try {
      const analysisRef = doc(db, 'analyses', analysisId)
      await updateDoc(analysisRef, {
        status: 'obsolete',
        updatedAt: new Date(),
      })
      logger.debug('Analysis invalidated', { analysisId });
      return { success: true }
    } catch (error) {
      logger.error('Failed to invalidate analysis', error, { analysisId })
      throw error
    }
  }

  // Robert C. Martin: "Do one thing, do it well"
  // Invalidate ALL existing analyses for a repo/timePeriod combination
  static async invalidateAllAnalyses(repoUrl: string, timePeriod: string) {
    try {
      // Find all completed analyses (not already obsolete)
      const q = query(
        collection(db, 'analyses'),
        where('repositoryUrl', '==', repoUrl),
        where('timePeriod', '==', timePeriod),
        where('status', '==', 'completed')
      )

      const querySnapshot = await getDocs(q)

      if (querySnapshot.empty) {
        return { success: true, count: 0 }
      }

      // Batch update all to obsolete
      const batch = writeBatch(db)
      querySnapshot.docs.forEach(docSnap => {
        batch.update(docSnap.ref, {
          status: 'obsolete',
          updatedAt: new Date(),
        })
      })

      await batch.commit()
      logger.info('Invalidated all analyses', { repoUrl, timePeriod, count: querySnapshot.size });
      return { success: true, count: querySnapshot.size }
    } catch (error) {
      logger.error('Failed to invalidate all analyses', error, { repoUrl, timePeriod })
      throw error
    }
  }

  // Commit operations
  static async storeCommits(commits: CommitData[]) {
    const batch = writeBatch(db)

    commits.forEach(commit => {
      const docRef = doc(collection(db, 'commits'))
      batch.set(docRef, {
        ...commit,
        createdAt: new Date()
      })
    })

    await batch.commit()
    return commits.length
  }

  static async getCommitsForAnalysis(analysisId: string) {
    const q = query(
      collection(db, 'commits'),
      where('analysisId', '==', analysisId),
      orderBy('commitDate', 'desc')
    )

    const snapshot = await getDocs(q)
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  }

  // Repository cache operations
  static async getCachedRepository(repoUrl: string) {
    const docRef = doc(db, 'repositories', repoUrl)
    const docSnap = await getDoc(docRef)
    return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
  }

  static async cacheRepository(repoUrl: string, data: Record<string, unknown>) {
    await setDoc(doc(db, 'repositories', repoUrl), {
      ...data,
      cachedAt: new Date(),
      lastAccessed: new Date()
    })
  }

  static async updateRepositoryAccess(repoUrl: string) {
    await updateDoc(doc(db, 'repositories', repoUrl), {
      lastAccessed: new Date()
    })
  }

  // Bulk operations for cleanup
  static async deleteOldAnalyses(daysOld: number = 30) {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysOld)

    const q = query(
      collection(db, 'analyses'),
      where('createdAt', '<', cutoffDate),
      where('status', 'in', ['completed', 'failed'])
    )

    const snapshot = await getDocs(q)
    const batch = writeBatch(db)

    snapshot.docs.forEach(doc => {
      batch.delete(doc.ref)
    })

    await batch.commit()
    return snapshot.docs.length
  }

  // Analytics and reporting
  static async getAnalysisStats() {
    const analysesRef = collection(db, 'analyses')

    const [totalSnapshot, completedSnapshot, failedSnapshot] = await Promise.all([
      getDocs(analysesRef),
      getDocs(query(analysesRef, where('status', '==', 'completed'))),
      getDocs(query(analysesRef, where('status', '==', 'failed')))
    ])

    const total = totalSnapshot.size
    const completed = completedSnapshot.size
    const failed = failedSnapshot.size

    return {
      total,
      completed,
      failed,
      successRate: total > 0 ? ((completed / total) * 100).toFixed(1) : '0'
    }
  }
}