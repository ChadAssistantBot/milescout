import { calculateDistance } from '@/lib/utils'
import type { Trip, DashboardStats } from '@/lib/types'
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  orderBy,
  where,
  Timestamp,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'

export async function startTrip(userId: string, startAddress: string, startLat: number, startLng: number): Promise<string> {
  const tripRef = collection(db, 'trips')
  const newDocRef = await addDoc(tripRef, {
    userId,
    startAddress,
    endAddress: '',
    startLat,
    startLng,
    endLat: null,
    endLng: null,
    distanceMiles: 0,
    durationSeconds: 0,
    status: 'active',
    note: '',
    startedAt: new Date().toISOString(),
    endedAt: null,
    createdAt: new Date().toISOString(),
  })
  return newDocRef.id
}

export async function completeTrip(tripId: string, endAddress: string, endLat: number, endLng: number): Promise<void> {
  const tripRef = doc(db, 'trips', tripId)
  const tripSnap = await getDoc(tripRef)
  
  if (!tripSnap.exists()) throw new Error('Trip not found')
  
  const data = tripSnap.data()
  const distanceMiles = calculateDistance(
    data.startLat, data.startLng,
    endLat, endLng
  )

  const startTime = new Date(data.startedAt).getTime()
  const endTime = new Date().getTime()
  const durationSeconds = Math.round((endTime - startTime) / 1000)

  await updateDoc(tripRef, {
    endAddress,
    endLat,
    endLng,
    distanceMiles,
    durationSeconds,
    status: 'completed',
    endedAt: new Date().toISOString(),
  })
}

export async function getUserTrips(userId: string): Promise<Trip[]> {
  const tripsRef = collection(db, 'trips')
  const q = query(
    tripsRef,
    where('userId', '==', userId),
    orderBy('startedAt', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trip))
}

export async function getActiveTrip(userId: string): Promise<Trip | null> {
  const tripsRef = collection(db, 'trips')
  const q = query(
    tripsRef,
    where('userId', '==', userId),
    where('status', '==', 'active')
  )
  const snapshot = await getDocs(q)
  if (snapshot.empty) return null
  const doc = snapshot.docs[0]
  return { id: doc.id, ...doc.data() } as Trip
}

export async function deleteTrip(tripId: string): Promise<void> {
  await deleteDoc(doc(db, 'trips', tripId))
}

export async function getDashboardStats(userId: string, mileageRate: number): Promise<DashboardStats> {
  const tripsRef = collection(db, 'trips')
  const receiptsRef = collection(db, 'receipts')
  
  const [tripsSnap, receiptsSnap] = await Promise.all([
    getDocs(query(tripsRef, where('userId', '==', userId))),
    getDocs(query(receiptsRef, where('userId', '==', userId))),
  ])

  const trips = tripsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
  const receipts = receiptsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))

  const now = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  let totalMiles = 0
  let thisWeekMiles = 0
  let thisMonthMiles = 0

  trips.forEach((trip: any) => {
    const startedAt = new Date(trip.startedAt).getTime()
    const miles = trip.distanceMiles || 0
    totalMiles += miles
    if (startedAt >= weekAgo.getTime()) thisWeekMiles += miles
    if (startedAt >= monthAgo.getTime()) thisMonthMiles += miles
  })

  let totalExpenses = 0
  receipts.forEach((receipt: any) => {
    totalExpenses += receipt.totalAmount || 0
  })

  return {
    totalMiles,
    totalExpenses,
    totalTaxDeduction: totalMiles * mileageRate,
    thisWeekMiles,
    thisMonthMiles,
    tripCount: trips.length,
    receiptCount: receipts.length,
  }
}
