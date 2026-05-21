"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { getUserProfile } from "@/lib/user"
import { getUserTrips, getDashboardStats } from "@/lib/trips"
import { getUserReceipts } from "@/lib/receipts"
import { TrendingUp, MapPin, Receipt, DollarSign } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import type { DashboardStats, Trip, Receipt as ReceiptType } from "@/lib/types"

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [trips, setTrips] = useState<Trip[]>([])
  const [receipts, setReceipts] = useState<ReceiptType[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    
    const loadData = async () => {
      setLoading(true)
      
      try {
        // Load user profile
        const userProfile = await getUserProfile(user.uid)
        setProfile(userProfile)
        
        // Load trips
        const userTrips = await getUserTrips(user.uid)
        setTrips(userTrips)
        
        // Load receipts
        const userReceipts = await getUserReceipts(user.uid)
        setReceipts(userReceipts)
        
        // Calculate stats
        const mileageRate = userProfile?.mileageRate || 0.70
        const dashboardStats = await getDashboardStats(user.uid, mileageRate)
        setStats(dashboardStats)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [user])

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your data...</p>
        </div>
      </div>
    )
  }

  const displayStats = stats || {
    totalMiles: 0,
    totalExpenses: 0,
    totalTaxDeduction: 0,
    thisWeekMiles: 0,
    thisMonthMiles: 0,
    tripCount: 0,
    receiptCount: 0,
  }

  const displayTrips = trips.slice(0, 5)
  const displayReceipts = receipts.slice(0, 3)

  return (
    <div className="p-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Track your miles and expenses for taxes</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              Total Miles
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{displayStats.totalMiles.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {displayStats.tripCount} trips tracked
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" />
              Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${displayStats.totalExpenses.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {displayStats.receiptCount} receipts
            </p>
          </CardContent>
        </Card>

        <Card className="col-span-2 bg-primary text-primary-foreground">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2 text-primary-foreground/80">
              <DollarSign className="w-4 h-4" />
              Estimated Tax Deduction
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              ${displayStats.totalTaxDeduction.toFixed(2)}
            </div>
            <p className="text-xs text-primary-foreground/70 mt-1">
              Based on ${profile?.mileageRate || 0.70}/mile standard rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Quick Actions</h2>
        <Link href="/trips">
          <Button className="w-full h-14 text-lg" size="lg">
            <MapPin className="w-5 h-5 mr-2" />
            Start New Trip
          </Button>
        </Link>
        <Link href="/receipts">
          <Button variant="outline" className="w-full h-14 text-lg">
            <Receipt className="w-5 h-5 mr-2" />
            Scan Receipt
          </Button>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Recent Activity</h2>
        {displayTrips.length === 0 && displayReceipts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MapPin className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
              <p className="text-muted-foreground">No activity yet. Start tracking your first trip!</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-4 space-y-3">
              {displayTrips.map((trip) => (
                <div key={trip.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{trip.startAddress || 'Trip'}</p>
                      <p className="text-xs text-muted-foreground">
                        {trip.distanceMiles.toFixed(1)} miles • {new Date(trip.startedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={trip.status === 'completed' ? 'success' : 'warning'}>
                    {trip.status}
                  </Badge>
                </div>
              ))}
              
              {displayReceipts.map((receipt) => (
                <div key={receipt.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Receipt className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{receipt.merchantName || 'Receipt'}</p>
                      <p className="text-xs text-muted-foreground">
                        ${receipt.totalAmount?.toFixed(2)} • {receipt.category}
                      </p>
                    </div>
                  </div>
                  <Badge variant="success">{receipt.category}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
