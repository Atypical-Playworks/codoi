import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, updateDoc, setDoc, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firestore
export const db = getFirestore(app)

// Helper functions for common operations
export const getAnalysis = async (id: string) => {
  const docRef = doc(db, 'analyses', id)
  const docSnap = await getDoc(docRef)
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } : null
}

export const updateAnalysis = async (id: string, data: Record<string, unknown>) => {
  await updateDoc(doc(db, 'analyses', id), {
    ...data,
    updatedAt: new Date(),
  })
}

export const createAnalysis = async (data: Record<string, unknown>) => {
  const docRef = doc(collection(db, 'analyses'))
  const analysisData = {
    ...data,
    id: docRef.id,
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await setDoc(docRef, analysisData)
  return analysisData
}

export const checkExistingAnalysis = async (repoUrl: string, timePeriod: string) => {
  const q = query(
    collection(db, 'analyses'),
    where('repositoryUrl', '==', repoUrl),
    where('timePeriod', '==', timePeriod),
    where('status', '==', 'completed'),
    orderBy('createdAt', 'desc'),
    limit(1)
  )

  const snapshot = await getDocs(q)
  return snapshot.empty ? null : { id: snapshot.docs[0].id, ...snapshot.docs[0].data() }
}