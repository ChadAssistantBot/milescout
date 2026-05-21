import Link from "next/link"
import { MapPin, Receipt, DollarSign, ArrowRight, Shield, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="w-20 h-20 bg-primary rounded-3xl flex items-center justify-center mb-8">
          <MapPin className="w-10 h-10 text-white" />
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold mb-4 max-w-2xl">
          Track your miles.
          <span className="text-primary"> Maximize your deductions.</span>
        </h1>
        
        <p className="text-lg text-muted-foreground max-w-lg mb-8">
          The simple, affordable mileage and receipt tracker for freelancers, gig workers, and small businesses. 
          Save on taxes without the hassle.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
          <Link href="/signup" className="flex-1">
            <Button size="lg" className="w-full text-lg">
              Get Started Free
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
          <Link href="/login" className="flex-1">
            <Button variant="outline" size="lg" className="w-full text-lg">
              Sign In
            </Button>
          </Link>
        </div>

        <p className="text-sm text-muted-foreground mt-4">
          7-day free trial • No credit card required
        </p>
      </section>

      {/* Features Section */}
      <section className="px-4 py-16 bg-muted/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-12">Everything you need to track expenses</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-0 shadow-md">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">GPS Mileage Tracking</h3>
                <p className="text-muted-foreground text-sm">
                  Automatic trip detection and distance calculation. Just start your engine and let MileScout do the rest.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Receipt className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Receipt Scanning</h3>
                <p className="text-muted-foreground text-sm">
                  Snap a photo of any receipt and let our OCR extract the details. No more sticky notes or paper clutter.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Tax-Ready Reports</h3>
                <p className="text-muted-foreground text-sm">
                  Export professional reports that your accountant will love. CSV and PDF formats available.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-4">Simple, transparent pricing</h2>
          <p className="text-muted-foreground text-center mb-12">
            Start free, upgrade when you need to
          </p>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            {/* Free Plan */}
            <Card className="border-2">
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-semibold">Free</h3>
                  <p className="text-3xl font-bold mt-2">$0<span className="text-lg font-normal text-muted-foreground">/mo</span></p>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">5 trips per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">3 receipts per month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">Basic mileage tracking</span>
                  </li>
                </ul>
                <Link href="/signup" className="block">
                  <Button variant="outline" className="w-full">
                    Get Started
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="border-2 border-primary relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                Most Popular
              </div>
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-xl font-semibold">Pro</h3>
                  <p className="text-3xl font-bold mt-2">$4.99<span className="text-lg font-normal text-muted-foreground">/mo</span></p>
                </div>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm"><strong>Unlimited</strong> trips & receipts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">Receipt OCR scanning</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">CSV & PDF exports</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-4 h-4 text-primary" />
                    <span className="text-sm">Priority support</span>
                  </li>
                </ul>
                <Link href="/signup" className="block">
                  <Button className="w-full">
                    Start 7-Day Free Trial
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="px-4 py-12 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <Shield className="w-10 h-10 mx-auto text-primary mb-4" />
          <h3 className="text-lg font-semibold mb-2">Your data is secure</h3>
          <p className="text-muted-foreground text-sm max-w-lg mx-auto">
            End-to-end encryption, GDPR compliant, and we never sell your data. 
            Your mileage and expense information stays private.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-8 text-center text-sm text-muted-foreground border-t">
        <p>© 2026 MileScout. All rights reserved.</p>
      </footer>
    </div>
  )
}
