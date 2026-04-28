'use client'

import React from "react"

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Menu, X, Bell, LogOut, Settings, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { User } from '@/lib/types'
import { HeaderUserProfile } from '@/components/layout/header-user-profile'

interface SidebarItem {
  label: string
  href: string
  icon: React.ReactNode
  badge?: number
  spacing?: boolean
  activeColor?: 'primary' | 'accent' | 'success' | 'destructive'
}

interface AppLayoutProps {
  children: React.ReactNode
  user: User
  sidebarItems: SidebarItem[]
}

export function AppLayout({ children, user, sidebarItems }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (href: string) => pathname.startsWith(href)

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Navigation */}
      <div className="sticky top-0 z-40 lg:hidden border-b bg-card">
        <div className="flex items-center justify-between p-4">
          <Link href="/" className="text-lg font-bold text-primary">
            ClaimLens AI
          </Link>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center gap-2 p-6 border-b border-sidebar-border">
            <div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
              <span className="text-sidebar-primary-foreground font-bold text-sm">CL</span>
            </div>
            <div>
              <div className="font-bold text-sm text-sidebar-foreground">ClaimLens AI</div>
              <div className="text-xs text-sidebar-foreground/60">{user.role}</div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-auto p-4">
            <div className="space-y-2">
              {sidebarItems.map((item, idx) => {
                const isItemActive = isActive(item.href)
                const colorClass = item.activeColor === 'accent' ? 'bg-accent text-accent-foreground' : 'bg-sidebar-primary text-sidebar-primary-foreground'

                return (
                  <Link key={item.href} href={item.href}>
                    <button
                      onClick={() => setSidebarOpen(false)}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${
                        isItemActive
                          ? colorClass
                          : 'text-sidebar-foreground hover:bg-sidebar-accent'
                      } ${item.spacing && idx > 0 ? 'mt-3' : ''}`}
                    >
                      {item.icon}
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && (
                        <span className="bg-sidebar-primary text-sidebar-primary-foreground text-xs rounded-full px-2 py-0.5">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* User Section */}
          <div className="p-4 border-t border-sidebar-border">
            <button className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-sidebar-accent transition-colors text-sm">
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 border-b bg-card h-16 hidden lg:flex items-center gap-4 px-6">
          <div className="flex-1 flex items-center gap-2 bg-input rounded-lg px-3">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search claims..."
              className="border-0 bg-transparent outline-none text-sm"
            />
          </div>

          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 hover:opacity-80">
                  <HeaderUserProfile />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="w-4 h-4 mr-2" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer text-destructive">
                  <LogOut className="w-4 h-4 mr-2" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}
