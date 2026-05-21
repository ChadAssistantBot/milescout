"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { CreditCard, Check, Shield, RefreshCw, XCircle } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { doc, updateDoc } from "firebase/firestore"
import { auth as firebaseAuth, db } from "@/lib/firebase"
import {
  initializePurchases,
  getOfferings,
  getSubscriptionStatus,
  purchasePackage,
  restorePurchases,
  formatPrice,
  getPlanFeatures,
  setRevenueCatUserId,
  type SubscriptionPlan,
} from "@/lib/purchases"

export default function SubscriptionPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [subscription, setSubscription] = useState<any>(null)
  const [plans, setPlans] = useState<SubscriptionPlan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [offerings, setOfferings] = useState<any[]>([])

  useEffect(() => {
    loadSubscriptionStatus()
    loadPlans()
  }, [])

  const loadSubscriptionStatus = async () => {
    try {
      const customerInfo = await getSubscriptionStatus()
      setSubscription(customerInfo)
    } catch (error) {
      console.error('Failed to load subscription status:', error)
    }
  }

  const loadPlans = async () => {
    try {
      const offeringsList = await getOfferings()
      setOfferings(offeringsList || [])
      
      // Convert RevenueCat offerings to subscription plans
      const planList: SubscriptionPlan[] = []
      
      offeringsList?.forEach(offering => {
        offering.availablePackages?.forEach((pkg: any) => {
          planList.push({
            id: pkg.identifier,
            title: (pkg as any).product?.name || 'Pro Plan',
            price: formatPrice((pkg as any).product?.priceInCents || 499, (pkg as any).product?.currencyCode || 'USD'),
            interval: pkg.plans?.[0]?.periodUnit || 'month',
            features: getPlanFeatures(pkg),
            recommended: (offering as any).defaultPackage === pkg,
          })
        })
      })

      if (planList.length === 0) {
        // Fallback plan if no offerings configured yet
        planList.push({
          id: 'pro_monthly',
          title: 'Pro Plan',
          price: '$4.99',
          interval: 'month',
          features: [
            '✅ 7-day free trial',
            'Unlimited trips & mileage tracking',
            'Unlimited receipt scanning with OCR',
            'Tax-ready CSV & PDF exports',
            'Priority email support',
            'Custom tax rate configuration',
          ],
          recommended: true,
        })
      }

      setPlans(planList)
    } catch (error) {
      console.error('Failed to load plans:', error)
      // Fallback to static plan if RevenueCat not configured
      setPlans([
        {
          id: 'pro_monthly',
          title: 'Pro Plan',
          price: '$4.99',
          interval: 'month',
          features: [
            '✅ 7-day free trial',
            'Unlimited trips & mileage tracking',
            'Unlimited receipt scanning with OCR',
            'Tax-ready CSV & PDF exports',
            'Priority email support',
            'Custom tax rate configuration',
          ],
          recommended: true,
        },
      ])
    }
  }

  const handlePurchase = async (planId: string) => {
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      // Set RevenueCat user ID before purchasing
      const firebaseUser = firebaseAuth.currentUser
      if (firebaseUser) {
        setRevenueCatUserId(firebaseUser.uid)
      }

      // Find the package for this plan
      const offering = offerings.find((o: any) => 
        o.availablePackages?.some((p: any) => p.identifier === planId)
      )
      
      const pkg = offering?.availablePackages?.find((p: any) => p.identifier === planId)
      
      if (!pkg) {
        throw new Error('Package not found')
      }

      // Purchase the package
      const result = await purchasePackage(pkg)
      
      setSuccess('Subscription activated successfully!')
      await loadSubscriptionStatus()
      
      // Update user profile in Firebase
      if (firebaseUser) {
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          subscriptionTier: 'pro',
          subscriptionExpiresAt: expiresAt,
        })
      }
    } catch (err: any) {
      if (err.message === 'SUBSCRIPTION_CANCELLED') {
        setError('Subscription cancelled')
      } else {
        setError(err.message || 'Failed to complete purchase')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleRestorePurchases = async () => {
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      await restorePurchases()
      setSuccess('Purchases restored successfully!')
      await loadSubscriptionStatus()
    } catch (error: any) {
      setError(error.message || 'Failed to restore purchases')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelSubscription = async () => {
    if (!confirm('Are you sure you want to cancel your subscription?')) return
    
    setLoading(true)
    setError(null)

    try {
      // RevenueCat handles cancellation through their dashboard
      // You can also use their API to cancel
      setError('Subscription cancellation is handled through your account settings')
    } catch (error: any) {
      setError(error.message || 'Failed to cancel subscription')
    } finally {
      setLoading(false)
    }
  }

  const isPro = subscription?.entitlements?.active?.['premium']?.isActive

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Subscription</h1>
        <p className="text-muted-foreground">Manage your plan and billing</p>
      </div>

      {/* Current Status */}
      <Card className={isPro ? "border-primary" : ""}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Your Plan</CardTitle>
              <CardDescription>
                {isPro ? "You're on the Pro plan" : "Upgrade to unlock all features"}
              </CardDescription>
            </div>
            {isPro && <Badge variant="default">Active</Badge>}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPro ? (
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-medium">Pro</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Next billing date</span>
                <span className="font-medium">
                  {subscription?.entitlements?.active?.['premium']?.expirationDate 
                    ? new Date(subscription.entitlements.active['premium'].expirationDate).toLocaleDateString()
                    : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Trial status</span>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full" onClick={handleRestorePurchases}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Restore Purchases
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-4">Upgrade to Pro for unlimited features</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error/Success Messages */}
      {error && (
        <Alert variant="destructive">
          <XCircle className="w-4 h-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <Check className="w-4 h-4" />
          <AlertTitle>Success!</AlertTitle>
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {/* Available Plans */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Available Plans</h2>
        <div className="grid gap-4">
          {plans.map(plan => (
            <Card 
              key={plan.id}
              className={`cursor-pointer transition-all ${
                selectedPlan === plan.id ? 'border-primary ring-2 ring-primary/20' : 'hover:border-primary/50'
              } ${plan.recommended ? 'border-primary' : ''}`}
              onClick={() => setSelectedPlan(plan.id)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{plan.title}</CardTitle>
                  {plan.recommended && (
                    <Badge variant="default" className="text-xs">Recommended</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">/{plan.interval}</span>
                  </div>

                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    className="w-full" 
                    disabled={loading || isPro}
                    onClick={(e) => {
                      e.stopPropagation()
                      handlePurchase(plan.id)
                    }}
                  >
                    {loading ? 'Processing...' : isPro ? 'Current Plan' : 'Subscribe Now'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Security & Trust */}
      <div className="bg-muted/50 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary mt-0.5" />
          <div>
            <h3 className="font-medium mb-1">Secure Payment</h3>
            <p className="text-sm text-muted-foreground">
              All payments are processed securely through RevenueCat with Stripe. 
              Your subscription can be cancelled anytime from your account settings.
            </p>
          </div>
        </div>
      </div>

      {/* Additional Options */}
      <div className="space-y-3">
        <Button variant="outline" className="w-full" onClick={handleRestorePurchases}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Restore Purchases
        </Button>
        
        {isPro && (
          <Button variant="outline" className="w-full" onClick={handleCancelSubscription}>
            <XCircle className="w-4 h-4 mr-2" />
            Cancel Subscription
          </Button>
        )}
      </div>
    </div>
  )
}
