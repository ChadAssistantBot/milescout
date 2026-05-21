"use client"

import { TrendingUp, MapPin, Receipt, Settings } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export function MobileNav() {
  const pathname = usePathname()
  
  const navItems = [
    { href: "/dashboard", icon: TrendingUp, label: "Dashboard" },
    { href: "/trips", icon: MapPin, label: "Trips" },
    { href: "/receipts", icon: Receipt, label: "Receipts" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ]
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50 pb-safe">
      <div className="max-w-2xl mx-auto flex justify-around py-2">
        {navItems.map(item => {
          const Icon = item.icon
          const isActive = pathname === item.href || 
            (item.href !== "/dashboard" && pathname?.startsWith(item.href))
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
