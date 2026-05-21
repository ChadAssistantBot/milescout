// RevenueCat Web SDK Integration
// Handles subscriptions via Stripe (web) + IAP (mobile when wrapped)
// Same API for both - RevenueCat normalizes it all

// @ts-nocheck - RevenueCat Web SDK types are incomplete

import type { Offering, Package, CustomerInfo } from '@revenuecat/purchases-js'

// RevenueCat Web API Key (get from https://app.revenuecat.com)
const REVENUECAT_API_KEY = process.env.NEXT_PUBLIC_REVENUECAT_API_KEY || ''

let currentUserId = 'anonymous'

export function setRevenueCatUserId(userId: string) {
  currentUserId = userId
}

let purchasesInitialized = false

export interface SubscriptionPlan {
  id: string
  title: string
  price: string
  interval: string
  features: string[]
  recommended?: boolean
}

export interface SubscriptionStatus {
  isActive: boolean
  planId: string | null
  expiresAt: string | null
  periodType: 'normal' | 'intro' | 'trial'
  billingIssueDetectedAt: string | null
  originalApplicationVersion: string | null
}

export async function initializePurchases() {
  if (purchasesInitialized) return

  try {
    const Purchases = await import('@revenuecat/purchases-js')
    
    await Purchases.Purchases.configure({
      apiKey: REVENUECAT_API_KEY,
      appUserId: currentUserId,
    })
    
    purchasesInitialized = true
    console.log('RevenueCat initialized for web')
  } catch (error) {
    console.error('Failed to initialize RevenueCat:', error)
  }
}

export async function getOfferings(): Promise<Offering[] | null> {
  try {
    const Purchases = await import('@revenuecat/purchases-js')
    await Purchases.Purchases.setAppUserId(currentUserId)
    const offerings = await Purchases.Purchases.getOfferings()
    return offerings?.offeringList || []
  } catch (error) {
    console.error('Failed to fetch offerings:', error)
    return null
  }
}

export async function getSubscriptionStatus(): Promise<CustomerInfo> {
  try {
    const Purchases = await import('@revenuecat/purchases-js')
    await Purchases.Purchases.setAppUserId(currentUserId)
    const customerInfo = await Purchases.Purchases.getCustomerInfo()
    return customerInfo
  } catch (error) {
    console.error('Failed to fetch subscription status:', error)
    throw error
  }
}

export async function purchasePackage(pkg: Package): Promise<{ subscriber: CustomerInfo }> {
  try {
    const Purchases = await import('@revenuecat/purchases-js')
    await Purchases.Purchases.setAppUserId(currentUserId)
    const result = await Purchases.Purchases.purchasePackage({
      package: pkg,
    })
    return result
  } catch (error: any) {
    // User cancelled or error occurred
    if (error.userCancelled) {
      throw new Error('SUBSCRIPTION_CANCELLED')
    }
    throw error
  }
}

export async function restorePurchases(): Promise<CustomerInfo> {
  try {
    const Purchases = await import('@revenuecat/purchases-js')
    await Purchases.Purchases.setAppUserId(currentUserId)
    const customerInfo = await Purchases.Purchases.restorePurchases()
    return customerInfo
  } catch (error) {
    console.error('Failed to restore purchases:', error)
    throw error
  }
}

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amount / 100) // RevenueCat returns amounts in cents
}

export function getPlanFeatures(plan: any): string[] {
  const features = [
    'Unlimited trips & mileage tracking',
    'Unlimited receipt scanning with OCR',
    'Tax-ready CSV & PDF exports',
    'Priority email support',
    'Custom tax rate configuration',
  ]

  // Add trial info if available
  if (plan.introductoryPrice?.subscriptionPeriodCount === '7') {
    features.unshift('✅ 7-day free trial')
  }

  return features
}
