import { MapPin, Receipt, TrendingUp, Settings, LogOut, User } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"

export function Header() {
  const router = useRouter()
  const { signOutUser } = useAuth()
  
  const handleSignOut = async () => {
    await signOutUser()
    router.push("/login")
  }
  
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-primary">MileScout</h1>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <User className="w-5 h-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

export function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-border z-50">
      <div className="max-w-2xl mx-auto flex justify-around py-2">
        <Link href="/dashboard" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <TrendingUp className="w-5 h-5" />
          <span className="text-xs mt-1">Dashboard</span>
        </Link>
        <Link href="/trips" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <MapPin className="w-5 h-5" />
          <span className="text-xs mt-1">Trips</span>
        </Link>
        <Link href="/receipts" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <Receipt className="w-5 h-5" />
          <span className="text-xs mt-1">Receipts</span>
        </Link>
        <Link href="/settings" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary transition-colors">
          <Settings className="w-5 h-5" />
          <span className="text-xs mt-1">Settings</span>
        </Link>
      </div>
    </nav>
  )
}
