"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { getUserProfile, updateUserProfile } from "@/lib/user"
import { LogOut } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import type { UserProfile } from "@/lib/types"

type SettingsTab = 'profile' | 'tax' | 'subscription' | 'preferences' | 'danger'

export default function SettingsPage() {
  const { user, signOutUser } = useAuth()
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [taxYear, setTaxYear] = useState(new Date().getFullYear().toString())
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  useEffect(() => {
    if (!user) return
    loadProfile()
  }, [user])

  const loadProfile = async () => {
    if (!user) return
    setLoading(true)
    try {
      const userProfile = await getUserProfile(user.uid)
      setProfile(userProfile)
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    if (!user) return
    setSaving(true)
    setSaveStatus('saving')
    try {
      await updateUserProfile(user.uid, {
        fullName: profile?.fullName || '',
        phoneNumber: profile?.phoneNumber || '',
        mileageRate: parseFloat(taxYear) ? 0.70 : 0.70, // Keep rate at 0.70
        updatedAt: new Date().toISOString(),
      })
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 2000)
      await loadProfile()
    } catch (error) {
      console.error('Error saving profile:', error)
      setSaveStatus('error')
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await signOutUser()
  }

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 bg-muted p-1 rounded-lg overflow-x-auto">
        {([
          { id: 'profile' as const, label: 'Profile' },
          { id: 'tax' as const, label: 'Tax' },
          { id: 'subscription' as const, label: 'Subscription' },
          { id: 'preferences' as const, label: 'Preferences' },
        ]).map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
              activeTab === tab.id 
                ? 'bg-background text-foreground shadow-sm' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Your personal information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profile?.fullName || ''}
                onChange={(e) => setProfile(prev => prev ? { ...prev, fullName: e.target.value } : null)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone (optional)</Label>
              <Input
                id="phone"
                value={profile?.phoneNumber || ''}
                onChange={(e) => setProfile(prev => prev ? { ...prev, phoneNumber: e.target.value } : null)}
              />
            </div>

            <div className="flex gap-2">
              {saveStatus === 'saving' && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin mr-2"></div>
                  Saving...
                </div>
              )}
              {saveStatus === 'saved' && (
                <div className="flex items-center text-sm text-green-600">
                  ✓ Saved
                </div>
              )}
              {saveStatus === 'error' && (
                <div className="flex items-center text-sm text-red-600">
                  ⚠ Save failed
                </div>
              )}
            </div>

            <Button onClick={saveProfile} disabled={saving} className="w-full">
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Tax Settings */}
      {activeTab === 'tax' && (
        <Card>
          <CardHeader>
            <CardTitle>Tax Settings</CardTitle>
            <CardDescription>Configure your tax deductions and preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="mileageRate">Mileage Rate ($/mile)</Label>
              <Input
                id="mileageRate"
                type="number"
                step="0.01"
                value={profile?.mileageRate || 0.70}
                onChange={(e) => setProfile(prev => prev ? { ...prev, mileageRate: parseFloat(e.target.value) } : null)}
              />
              <p className="text-xs text-muted-foreground">
                Standard mileage rate is $0.70/mile for 2025
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={profile?.currency || 'USD'}
                onValueChange={(value) => setProfile(prev => prev ? { ...prev, currency: value } : null)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD - US Dollar</SelectItem>
                  <SelectItem value="EUR">EUR - Euro</SelectItem>
                  <SelectItem value="GBP">GBP - British Pound</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={saveProfile} className="w-full">
              Save Tax Settings
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Subscription */}
      {activeTab === 'subscription' && (
        <Card>
          <CardHeader>
            <CardTitle>Subscription</CardTitle>
            <CardDescription>Manage your plan and billing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <p className="font-medium">
                  {profile?.subscriptionTier === 'pro' ? 'Pro Plan' : 'Free Plan'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {profile?.subscriptionTier === 'pro' 
                    ? '$4.99/month • Unlimited trips and receipts'
                    : 'Limited to 10 trips and 5 receipts per month'}
                </p>
              </div>
              {profile?.subscriptionTier === 'pro' ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Link href="/subscription">
                  <Button size="sm">Upgrade to Pro</Button>
                </Link>
              )}
            </div>

            {profile?.subscriptionTier === 'pro' && profile?.subscriptionExpiresAt && (
              <div className="text-sm text-muted-foreground text-center">
                Next billing date: {new Date(profile.subscriptionExpiresAt).toLocaleDateString()}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Preferences */}
      {activeTab === 'preferences' && (
        <Card>
          <CardHeader>
            <CardTitle>Preferences</CardTitle>
            <CardDescription>Customize your experience</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-track mileage</Label>
                <p className="text-sm text-muted-foreground">Automatically start tracking when you drive</p>
              </div>
              <Switch />
            </div>
            
            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label>Location accuracy</Label>
                <p className="text-sm text-muted-foreground">Use high accuracy mode</p>
              </div>
              <Select defaultValue="high">
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sign Out */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleSignOut} className="w-full">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
