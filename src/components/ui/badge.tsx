import { Check, X } from "lucide-react"

const Badge = ({ children, variant = "default", className }: { children: React.ReactNode, variant?: "default" | "success" | "warning" | "destructive", className?: string }) => {
  const variants = {
    default: "bg-primary/10 text-primary",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    destructive: "bg-red-100 text-red-800",
  }
  
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}

const BadgeCheck = ({ className }: { className?: string }) => (
  <Check className={`w-3 h-3 ${className}`} />
)

const BadgeX = ({ className }: { className?: string }) => (
  <X className={`w-3 h-3 ${className}`} />
)

export { Badge, BadgeCheck, BadgeX }
