'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { AuthLayout } from '@/components/auth-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, BadgeCheck, ArrowRight } from 'lucide-react'

export default function RoleSelectorPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    hover: { scale: 1.05, transition: { duration: 0.2 } },
  }

  return (
    <AuthLayout title="Sign In" description="Choose your role to continue">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-4">
        {/* Customer Card */}
        <Link href="/auth/customer?mode=login">
          <motion.div variants={cardVariants} whileHover="hover" className="w-full">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Sign in as Customer</CardTitle>
                    <CardDescription>Access your claims dashboard</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  File, track, and manage your insurance claims with real-time updates.
                </p>
                <div className="flex items-center text-primary font-medium text-sm gap-2">
                  Continue <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </Link>

        {/* Investigator Card */}
        <Link href="/auth/investigator?mode=login">
          <motion.div variants={cardVariants} whileHover="hover" className="w-full">
            <Card className="cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-amber-500">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <BadgeCheck className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <CardTitle>Sign in as Investigator</CardTitle>
                    <CardDescription>Access investigator tools</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Review claims, analyze evidence, and manage your investigation queue.
                </p>
                <div className="flex items-center text-primary font-medium text-sm gap-2">
                  Continue <ArrowRight className="w-4 h-4" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </Link>
      </motion.div>

      {/* Footer Links */}
      <motion.div
        className="text-center pt-6 border-t"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <p className="text-sm text-muted-foreground mb-4">New here?</p>
        <div className="space-y-2">
          <Link href="/auth/customer" className="block">
            <Button variant="ghost" className="w-full">
              Create Customer Account
            </Button>
          </Link>
          <Link href="/auth/investigator" className="block">
            <Button variant="ghost" className="w-full">
              Become an Investigator
            </Button>
          </Link>
        </div>
      </motion.div>
    </AuthLayout>
  )
}
