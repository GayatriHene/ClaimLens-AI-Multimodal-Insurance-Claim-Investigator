'use client'

import { useState } from 'react'
import { Clock, ChevronDown, Info } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface WorkloadData {
  assignedToday: number
  completedToday: number
  dailyCapacity: number
  workDays: string[]
  shiftStart: string
  shiftEnd: string
  autoAssign: boolean
  preferLowRisk: boolean
}

const DEFAULT_WORKLOAD: WorkloadData = {
  assignedToday: 8,
  completedToday: 3,
  dailyCapacity: 15,
  workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  shiftStart: '09:00',
  shiftEnd: '18:00',
  autoAssign: true,
  preferLowRisk: false,
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export function WorkloadScheduleCard() {
  const [workload, setWorkload] = useState<WorkloadData>(DEFAULT_WORKLOAD)
  const [isOpen, setIsOpen] = useState(false)
  const [tempCapacity, setTempCapacity] = useState(workload.dailyCapacity)
  const [capacityError, setCapacityError] = useState('')

  const remaining = Math.max(0, workload.dailyCapacity - workload.assignedToday)
  const capacityPercent = (workload.assignedToday / workload.dailyCapacity) * 100
  const isCapacityReached = workload.assignedToday >= workload.dailyCapacity

  const getCapacityColor = () => {
    if (capacityPercent >= 90) return 'bg-destructive'
    if (capacityPercent >= 70) return 'bg-yellow-500'
    return 'bg-green-600'
  }

  const getCapacityBgColor = () => {
    if (capacityPercent >= 90) return 'bg-destructive/10'
    if (capacityPercent >= 70) return 'bg-yellow-500/10'
    return 'bg-green-600/10'
  }

  const handleSaveCapacity = () => {
    const newCapacity = parseInt(tempCapacity.toString())

    if (newCapacity < 10) {
      setCapacityError('Minimum daily capacity is 10.')
      return
    }

    if (newCapacity > 50) {
      setCapacityError('Maximum daily capacity is 50.')
      return
    }

    setWorkload((prev) => ({ ...prev, dailyCapacity: newCapacity }))
    setCapacityError('')
    setIsOpen(false)
  }

  const handleSaveSchedule = () => {
    setIsOpen(false)
  }

  const toggleWorkDay = (day: string) => {
    setWorkload((prev) => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter((d) => d !== day)
        : [...prev.workDays, day],
    }))
  }

  return (
    <>
      <Card className="border-0 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Workload & Schedule
              </CardTitle>
              <CardDescription>Manage your daily capacity and work schedule</CardDescription>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="bg-white/50 backdrop-blur-sm">
                  <ChevronDown className="w-4 h-4 mr-1" />
                  Configure
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Workload & Schedule Settings</DialogTitle>
                  <DialogDescription>
                    Set your daily capacity and work schedule
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                  {/* Daily Capacity */}
                  <div className="space-y-3">
                    <Label className="text-base font-medium">Daily Claim Capacity</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        min={10}
                        max={50}
                        value={tempCapacity}
                        onChange={(e) => {
                          setTempCapacity(parseInt(e.target.value))
                          setCapacityError('')
                        }}
                        className="flex-1"
                      />
                      <span className="text-sm text-muted-foreground">claims/day</span>
                    </div>

                    {/* Quick suggestions */}
                    <div className="flex gap-2">
                      {[10, 15, 20].map((cap) => (
                        <Button
                          key={cap}
                          variant={tempCapacity === cap ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => {
                            setTempCapacity(cap)
                            setCapacityError('')
                          }}
                          className={tempCapacity === cap ? '' : 'bg-transparent'}
                        >
                          {cap}
                        </Button>
                      ))}
                    </div>

                    {capacityError && (
                      <p className="text-sm text-destructive">{capacityError}</p>
                    )}
                  </div>

                  {/* Work Days */}
                  <div className="space-y-3">
                    <Label className="text-base font-medium">Work Days</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {DAYS.map((day) => (
                        <Button
                          key={day}
                          variant={workload.workDays.includes(day) ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleWorkDay(day)}
                          className={workload.workDays.includes(day) ? '' : 'bg-transparent'}
                        >
                          {day.substring(0, 3)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Shift Times */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="shift-start">Shift Start</Label>
                      <Input
                        id="shift-start"
                        type="time"
                        value={workload.shiftStart}
                        onChange={(e) =>
                          setWorkload((prev) => ({ ...prev, shiftStart: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="shift-end">Shift End</Label>
                      <Input
                        id="shift-end"
                        type="time"
                        value={workload.shiftEnd}
                        onChange={(e) =>
                          setWorkload((prev) => ({ ...prev, shiftEnd: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  {/* Auto Assignment Toggles */}
                  <div className="space-y-3 border-t pt-4">
                    <Label className="text-base font-medium">Auto Assignment Rules</Label>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <input
                        type="checkbox"
                        id="auto-assign"
                        checked={workload.autoAssign}
                        onChange={(e) =>
                          setWorkload((prev) => ({ ...prev, autoAssign: e.target.checked }))
                        }
                        className="rounded border-border cursor-pointer"
                      />
                      <Label htmlFor="auto-assign" className="flex-1 cursor-pointer text-sm">
                        Auto-assign claims until capacity is reached
                      </Label>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <input
                        type="checkbox"
                        id="prefer-low"
                        checked={workload.preferLowRisk}
                        onChange={(e) =>
                          setWorkload((prev) => ({ ...prev, preferLowRisk: e.target.checked }))
                        }
                        className="rounded border-border cursor-pointer"
                      />
                      <Label htmlFor="prefer-low" className="flex-1 cursor-pointer text-sm">
                        Prefer low-risk claims when auto-assigning
                      </Label>
                    </div>
                  </div>

                  {/* Save Button */}
                  <Button onClick={handleSaveSchedule} className="w-full">
                    Save Schedule
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Today's Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-card/60 backdrop-blur-sm rounded-lg p-3 border border-border/50">
              <p className="text-xs text-muted-foreground font-medium">Assigned Today</p>
              <p className="text-2xl font-bold mt-1">{workload.assignedToday}</p>
            </div>
            <div className="bg-card/60 backdrop-blur-sm rounded-lg p-3 border border-border/50">
              <p className="text-xs text-muted-foreground font-medium">Completed Today</p>
              <p className="text-2xl font-bold mt-1">{workload.completedToday}</p>
            </div>
            <div className={`${getCapacityBgColor()} rounded-lg p-3 border border-border/50`}>
              <p className="text-xs text-muted-foreground font-medium">Remaining</p>
              <p className="text-2xl font-bold mt-1">{remaining}</p>
            </div>
          </div>

          {/* Capacity Meter */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Daily Capacity</Label>
              <span className="text-sm font-semibold">
                {workload.assignedToday} / {workload.dailyCapacity}
              </span>
            </div>

            <div className="relative w-full h-3 bg-muted rounded-full overflow-hidden border border-border/50">
              <div
                className={`h-full ${getCapacityColor()} transition-all duration-300`}
                style={{ width: `${Math.min(capacityPercent, 100)}%` }}
              />
            </div>

            {isCapacityReached && (
              <div className="flex items-center gap-2 p-2 bg-destructive/10 border border-destructive/30 rounded">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                <span className="text-xs font-medium text-destructive">Capacity reached</span>
              </div>
            )}
          </div>

          {/* Schedule Info */}
          <div className="bg-card/40 rounded-lg p-4 border border-border/50 space-y-2">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
              <div className="text-sm space-y-1">
                <p className="font-medium">Schedule</p>
                <p className="text-muted-foreground text-xs">
                  {workload.workDays.join(', ')} • {workload.shiftStart} - {workload.shiftEnd}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  )
}
