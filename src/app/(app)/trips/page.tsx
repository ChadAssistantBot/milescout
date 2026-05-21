"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { MapPin, Navigation, Flag, Clock, Plus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { startTrip, completeTrip, getUserTrips, getActiveTrip } from "@/lib/trips"
import type { Trip } from "@/lib/types"

type TripStatus = 'idle' | 'active' | 'completed'

export default function TripsPage() {
  const { user } = useAuth()
  const [status, setStatus] = useState<TripStatus>('idle')
  const [activeTripId, setActiveTripId] = useState<string | null>(null)
  const [endCoords, setEndCoords] = useState<{lat: number, lng: number} | null>(null)
  const [tripData, setTripData] = useState({
    purpose: '',
    category: 'business',
    startAddress: '',
    endAddress: '',
    note: ''
  })
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [endTime, setEndTime] = useState<Date | null>(null)
  const [distance, setDistance] = useState<number | null>(null)
  const [error, setError] = useState<string>('')
  const [trips, setTrips] = useState<Trip[]>([])
  const [loading, setLoading] = useState(true)

  const categories = [
    { value: 'business', label: 'Business' },
    { value: 'medical', label: 'Medical' },
    { value: 'charity', label: 'Charity' },
    { value: 'moving', label: 'Moving' },
  ]

  useEffect(() => {
    if (!user) return
    loadTrips()
  }, [user])

  const loadTrips = async () => {
    if (!user) return
    try {
      const data = await getUserTrips(user.uid)
      setTrips(data)
      
      // Check for active trip
      const active = await getActiveTrip(user.uid)
      if (active) {
        setStatus('active')
        setTripData({
          purpose: active.note,
          category: 'business',
          startAddress: active.startAddress || '',
          endAddress: '',
          note: '',
        })
        setStartTime(new Date(active.startedAt))
      }
    } catch (err) {
      console.error('Error loading trips:', err)
    } finally {
      setLoading(false)
    }
  }

  const startTripHandler = async () => {
    if (!user || !navigator.geolocation) {
      setError('Geolocation is not supported by your browser')
      return
    }

    try {
      setError('')
      
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const startLat = position.coords.latitude
          const startLng = position.coords.longitude
          
          try {
            // Reverse geocode the start location
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${startLat}&lon=${startLng}`)
            const data = await res.json()
            const address = data.display_name || 'Unknown Location'
            
            // Save to Firebase
            const tripId = await startTrip(user.uid, address, startLat, startLng)
            console.log('Trip started:', tripId)
            setActiveTripId(tripId)
            
            setTripData(prev => ({ ...prev, startAddress: address }))
            setStartTime(new Date())
            setStatus('active')
          } catch (geocodeErr) {
            // Save anyway even if geocoding fails
            const tripId = await startTrip(user.uid, 'Unknown Location', startLat, startLng)
            console.log('Trip started:', tripId)
            setActiveTripId(tripId)
            setStartTime(new Date())
            setStatus('active')
          }
        },
        (err) => {
          setError('Unable to get your location. Please enable location services.')
        }
      )
    } catch (err) {
      setError('Failed to start trip. Please try again.')
    }
  }

  const endTripHandler = async () => {
    if (!user || !navigator.geolocation) return

    try {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const endLat = position.coords.latitude
          const endLng = position.coords.longitude
          
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${endLat}&lon=${endLng}`)
            const data = await res.json()
            const address = data.display_name || 'Unknown Location'
            
            setEndCoords({ lat: endLat, lng: endLng })
            setTripData(prev => ({ ...prev, endAddress: address }))
            setEndTime(new Date())
            setStatus('completed')
          } catch {
            setEndCoords({ lat: endLat, lng: endLng })
            setEndTime(new Date())
            setStatus('completed')
          }
        },
        () => {
          setError('Unable to get your location.')
        }
      )
    } catch (err) {
      setError('Failed to end trip.')
    }
  }

  const saveTrip = async () => {
    if (!user || !activeTripId || !endCoords) return
    try {
      await completeTrip(
        activeTripId,
        tripData.endAddress || 'Unknown Location',
        endCoords.lat,
        endCoords.lng
      )
      
      // Reload trips
      await loadTrips()
      
      // Reset form
      setStatus('idle')
      setTripData({ purpose: '', category: 'business', startAddress: '', endAddress: '', note: '' })
      setStartTime(null)
      setEndTime(null)
      setDistance(null)
      setActiveTripId(null)
      setEndCoords(null)
    } catch (err) {
      setError('Failed to save trip.')
    }
  }

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading trips...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Trips</h1>
        <p className="text-muted-foreground">Track your business mileage</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Active Trip */}
      {status !== 'idle' && (
        <Card className="border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                {status === 'active' ? 'Trip Active' : 'Trip Completed'}
              </CardTitle>
              <Badge variant={status === 'active' ? 'success' : 'default'}>
                {status === 'active' ? (
                  <>
                    <Clock className="w-3 h-3 mr-1" />
                    Tracking
                  </>
                ) : 'Completed'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Navigation className="w-5 h-5 text-primary mt-0.5" />
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">Start</Label>
                  <p className="text-sm">{tripData.startAddress || 'Starting...'}</p>
                  <p className="text-xs text-muted-foreground">
                    {startTime?.toLocaleTimeString()}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Flag className="w-5 h-5 text-destructive mt-0.5" />
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">End</Label>
                  <p className="text-sm">{tripData.endAddress || 'Awaiting destination...'}</p>
                  <p className="text-xs text-muted-foreground">
                    {endTime?.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>

            {distance !== null && (
              <div className="bg-primary/10 rounded-lg p-4 text-center">
                <p className="text-3xl font-bold text-primary">{distance.toFixed(2)} mi</p>
                <p className="text-xs text-muted-foreground mt-1">Distance</p>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <Label htmlFor="purpose">Purpose</Label>
                <Input
                  id="purpose"
                  placeholder="e.g., Client meeting, Delivery"
                  value={tripData.purpose}
                  onChange={(e) => setTripData(prev => ({ ...prev, purpose: e.target.value }))}
                />
              </div>
              
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={tripData.category}
                  onValueChange={(value) => setTripData(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="note">Note (optional)</Label>
                <Input
                  id="note"
                  placeholder="Additional details"
                  value={tripData.note}
                  onChange={(e) => setTripData(prev => ({ ...prev, note: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {status === 'active' && (
                <Button onClick={endTripHandler} className="flex-1">
                  End Trip
                </Button>
              )}
              {status === 'completed' && (
                <Button onClick={saveTrip} className="flex-1">
                  Save Trip
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Start Trip Button */}
      {status === 'idle' && (
        <Button 
          onClick={startTripHandler} 
          className="w-full h-16 text-lg"
          size="lg"
        >
          <MapPin className="w-6 h-6 mr-2" />
          Start New Trip
        </Button>
      )}

      {/* Trip History */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Recent Trips</h2>
        <Card>
          <CardContent className="p-4 space-y-3">
            {trips.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No trips yet</p>
            ) : (
              trips.slice(0, 10).map((trip) => (
                <div key={trip.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex-1">
                    <p className="font-medium text-sm">
                      {trip.startAddress} → {trip.endAddress}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(trip.startedAt).toLocaleDateString()} at{' '}
                      {new Date(trip.startedAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-sm">{trip.distanceMiles.toFixed(1)} mi</p>
                    <Badge variant={trip.status === 'completed' ? 'success' : 'warning'} className="text-xs">
                      {trip.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
