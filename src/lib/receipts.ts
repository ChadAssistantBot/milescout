import type { Receipt } from './types'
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
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { db, storage } from './firebase'

export async function uploadReceiptImage(userId: string, file: File): Promise<string> {
  const timestamp = Date.now()
  const fileName = `receipts/${userId}/${timestamp}-${file.name}`
  const storageRef = ref(storage, fileName)
  await uploadBytes(storageRef, file)
  return await getDownloadURL(storageRef)
}

export async function addReceipt(
  userId: string,
  merchantName: string,
  totalAmount: number,
  category: string,
  photoUrl: string | null,
  tripId: string | null,
  date: string,
  note: string
): Promise<string> {
  const receiptsRef = collection(db, 'receipts')
  const newDocRef = await addDoc(receiptsRef, {
    userId,
    merchantName,
    totalAmount,
    currency: 'USD',
    category,
    photoUrl,
    tripId,
    date,
    note,
    createdAt: new Date().toISOString(),
  })
  return newDocRef.id
}

export async function getUserReceipts(userId: string): Promise<Receipt[]> {
  const receiptsRef = collection(db, 'receipts')
  const q = query(
    receiptsRef,
    where('userId', '==', userId),
    orderBy('date', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Receipt))
}

export async function deleteReceipt(receiptId: string, photoUrl: string | null): Promise<void> {
  // Delete photo from storage if it exists
  if (photoUrl) {
    try {
      const storageRef = ref(storage, photoUrl)
      await deleteObject(storageRef)
    } catch (error) {
      console.warn('Error deleting photo:', error)
    }
  }
  // Delete from Firestore
  await deleteDoc(doc(db, 'receipts', receiptId))
}

export async function updateReceipt(
  receiptId: string,
  updates: Partial<Receipt>
): Promise<void> {
  await updateDoc(doc(db, 'receipts', receiptId), updates)
}

// Calculate totals for dashboard
export async function getTotalExpenses(userId: string): Promise<number> {
  const receipts = await getUserReceipts(userId)
  return receipts.reduce((total, receipt) => total + (receipt.totalAmount || 0), 0)
}
