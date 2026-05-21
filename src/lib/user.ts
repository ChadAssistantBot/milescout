// User profile utilities
import { doc, getDoc, setDoc, updateDoc, type DocumentData } from 'firebase/firestore'
import { db } from './firebase'
import type { UserProfile } from './types'

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', userId)
    const userSnap = await getDoc(userRef)
    if (userSnap.exists()) {
      return userSnap.data() as UserProfile
    }
    return null
  } catch (error) {
    console.error('Error getting user profile:', error)
    return null
  }
}

export async function initializeUserProfile(userId: string, email: string, displayName?: string) {
  const userRef = doc(db, 'users', userId)
  const userSnap = await getDoc(userRef)
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      id: userId,
      email,
      fullName: displayName || '',
      phoneNumber: '',
      subscriptionTier: 'free',
      subscriptionExpiresAt: null,
      mileageRate: 0.70,
      currency: 'USD',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }
  return getUserProfile(userId)
}

export async function updateUserProfile(userId: string, updates: Partial<UserProfile>) {
  const userRef = doc(db, 'users', userId)
  await updateDoc(userRef, {
    ...updates,
    updatedAt: new Date().toISOString(),
  })
  return getUserProfile(userId)
}
