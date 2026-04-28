'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AuthLayout } from '@/components/auth-layout'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { InvestigatorRegistrationForm } from '@/components/investigator-registration-form'
import { InvestigatorLoginForm } from '@/components/investigator-login-form'

export default function InvestigatorAuthPage() {
  const [activeTab, setActiveTab] = useState('register')

  return (
    <AuthLayout
      title="Investigator Portal"
      description="Manage claims and access investigation tools"
    >
      <Card className="p-0 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 rounded-b-none">
            <TabsTrigger value="register">Create Account</TabsTrigger>
            <TabsTrigger value="login">Login</TabsTrigger>
          </TabsList>

          <div className="p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <TabsContent value="register" className="mt-0">
                  <InvestigatorRegistrationForm key={`register-${activeTab}`} />
                </TabsContent>

                <TabsContent value="login" className="mt-0">
                  <InvestigatorLoginForm key={`login-${activeTab}`} />
                </TabsContent>
              </motion.div>
            </AnimatePresence>
          </div>
        </Tabs>
      </Card>
    </AuthLayout>
  )
}
