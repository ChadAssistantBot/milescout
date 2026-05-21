export type UserProfile = {
  id: string
  email: string
  fullName: string
  phoneNumber: string
  subscriptionTier: 'free' | 'pro'
  subscriptionExpiresAt: string | null
  mileageRate: number
  currency: string
  createdAt: string
  updatedAt: string
}

export type Trip = {
  id: string
  userId: string
  startedAt: string
  endedAt: string | null
  startAddress: string
  endAddress: string
  startLat: number | null
  startLng: number | null
  endLat: number | null
  endLng: number | null
  distanceMiles: number
  durationSeconds: number | null
  status: 'active' | 'completed' | 'cancelled'
  note: string
  createdAt: string
}

export type Receipt = {
  id: string
  userId: string
  merchantName: string
  totalAmount: number
  currency: string
  category: string
  photoUrl: string | null
  tripId: string | null
  date: string
  note: string
  createdAt: string
}

export type DashboardStats = {
  totalMiles: number
  totalExpenses: number
  totalTaxDeduction: number
  thisWeekMiles: number
  thisMonthMiles: number
  tripCount: number
  receiptCount: number
}
