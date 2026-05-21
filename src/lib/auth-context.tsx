// Firebase Auth Context
// Handles user authentication state for the entire app

"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { 
  onAuthStateChanged, 
  signOut, 
  type User,
  type AuthError 
} from 'firebase/auth'
import { auth } from '@/lib/firebase'
import { useRouter, usePathname } from 'next/navigation'

interface AuthContextType {
  user: User | null
  loading: boolean
  signOutUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signOutUser: async () => {},
})

export function useAuth() {
  return useContext(AuthContext)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  // Protect routes - redirect to login if not authenticated
  useEffect(() => {
    if (loading) return

    const protectedRoutes = ['/dashboard', '/trips', '/receipts', '/settings', '/subscription']
    const authRoutes = ['/login', '/signup']
    
    const isProtectedRoute = protectedRoutes.some(route => 
      pathname.startsWith(route)
    )
    const isAuthRoute = authRoutes.some(route => 
      pathname.startsWith(route)
    )

    // If not logged in and on protected route, redirect to login
    if (isProtectedRoute && !user) {
      router.push('/login')
    }

    // If logged in and on auth route, redirect to dashboard
    if (isAuthRoute && user) {
      router.push('/dashboard')
    }
  }, [user, loading, pathname, router])

  const signOutUser = async () => {
    try {
      await signOut(auth)
      router.push('/login')
    } catch (error: unknown) {
      const authError = error as { message?: string }
      console.error('Sign out error:', authError.message || 'Unknown error')
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, signOutUser }}>
      {children}
    </AuthContext.Provider>
  )
}
