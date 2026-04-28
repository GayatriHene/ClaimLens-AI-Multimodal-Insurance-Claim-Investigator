'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowRight, Shield, Users, BarChart3, Zap } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Navbar */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">CL</span>
            </div>
            <span className="font-bold text-lg text-foreground">ClaimLens AI</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost">Features</Button>
            <Button variant="ghost">Pricing</Button>
            <Link href="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
        <div className="text-center space-y-6 mb-16">
          <h1 className="text-5xl sm:text-6xl font-bold text-foreground text-balance">
            Intelligent Insurance Claims Processing
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            ClaimLens AI automates claim investigation with multimodal AI analysis, fraud detection, and seamless customer communication.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link href="/auth/customer">
              <Button size="lg" className="gap-2">
                Start as Customer
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/auth/investigator">
              <Button size="lg" variant="outline" className="gap-2 bg-transparent">
                Start as Investigator
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Fraud Detection</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>AI-powered fraud detection using multimodal evidence analysis</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Zap className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Fast Processing</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Process claims 10x faster with automated AI analysis</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Role-Based Access</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Separate portals for customers and investigators</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <BarChart3 className="w-8 h-8 text-primary mb-2" />
              <CardTitle className="text-lg">Real-time Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Track claims and metrics with live dashboards</CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Role Selector */}
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-10">Choose Your Role</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Customer Card */}
            <Link href="/auth/customer">
              <Card className="hover:shadow-xl transition-all cursor-pointer hover:border-primary/50">
                <CardHeader>
                  <CardTitle>For Customers</CardTitle>
                  <CardDescription>File and track insurance claims</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      File new insurance claims
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Upload evidence easily
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Track claim status in real-time
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Get AI-powered analysis
                    </li>
                  </ul>
                  <Button className="w-full gap-2 mt-4">
                    Enter Customer Portal
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </Link>

            {/* Investigator Card */}
            <Link href="/auth/investigator">
              <Card className="hover:shadow-xl transition-all cursor-pointer hover:border-primary/50">
                <CardHeader>
                  <CardTitle>For Investigators</CardTitle>
                  <CardDescription>Manage and analyze claims</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Review claim queue
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Access AI insights
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Detect fraud patterns
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-primary">✓</span>
                      Make informed decisions
                    </li>
                  </ul>
                  <Button className="w-full gap-2 mt-4 bg-transparent" variant="outline">
                    Enter Investigator Portal
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card/50 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-muted-foreground text-sm">
          <p>© 2024 ClaimLens AI. All rights reserved. Built with Next.js and AI.</p>
        </div>
      </footer>
    </div>
  )
}
