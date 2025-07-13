'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Clock, Save, Edit2, Check, X } from 'lucide-react'
import { AdminLayout } from '@/components/AdminLayout'

interface WorkingHour {
  id: string
  day_of_week: number
  day_name: string
  start_time: string
  end_time: string
  is_closed: boolean
  formatted_hours: string
}

interface EditingHour extends WorkingHour {
  isEditing: boolean
  newStartTime: string
  newEndTime: string
  newIsClosed: boolean
}

export default function WorkingHoursPage() {
  const [workingHours, setWorkingHours] = useState<EditingHour[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    fetchWorkingHours()
  }, [])

  const fetchWorkingHours = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/working-hours')
      if (!response.ok) {
        throw new Error('Failed to fetch working hours')
      }
      const data = await response.json()
      
      // Transform data for editing
      const editableHours = data.workingHours.map((hour: WorkingHour) => ({
        ...hour,
        isEditing: false,
        newStartTime: hour.start_time.slice(0, 5),
        newEndTime: hour.end_time.slice(0, 5),
        newIsClosed: hour.is_closed
      }))
      
      setWorkingHours(editableHours)
    } catch (error) {
      console.error('Error fetching working hours:', error)
      alert('Failed to load working hours')
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = (id: string) => {
    setEditingId(id)
    setWorkingHours(prev => 
      prev.map(hour => 
        hour.id === id 
          ? { ...hour, isEditing: true }
          : hour
      )
    )
  }

  const handleCancel = (id: string) => {
    setEditingId(null)
    setWorkingHours(prev => 
      prev.map(hour => 
        hour.id === id 
          ? { 
              ...hour, 
              isEditing: false,
              newStartTime: hour.start_time.slice(0, 5),
              newEndTime: hour.end_time.slice(0, 5),
              newIsClosed: hour.is_closed
            }
          : hour
      )
    )
  }

  const handleSave = async (id: string) => {
    const hour = workingHours.find(h => h.id === id)
    if (!hour) return

    setIsSaving(true)
    try {
      const response = await fetch('/api/working-hours', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          dayOfWeek: hour.day_of_week,
          startTime: hour.newIsClosed ? '00:00:00' : `${hour.newStartTime}:00`,
          endTime: hour.newIsClosed ? '00:00:00' : `${hour.newEndTime}:00`,
          isClosed: hour.newIsClosed
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update working hours')
      }

      // Update local state
      setWorkingHours(prev => 
        prev.map(h => 
          h.id === id 
            ? { 
                ...h, 
                isEditing: false,
                start_time: hour.newIsClosed ? '00:00:00' : `${hour.newStartTime}:00`,
                end_time: hour.newIsClosed ? '00:00:00' : `${hour.newEndTime}:00`,
                is_closed: hour.newIsClosed,
                formatted_hours: hour.newIsClosed 
                  ? 'Closed' 
                  : `${hour.newStartTime} - ${hour.newEndTime}`
              }
            : h
        )
      )
      
      setEditingId(null)
      alert('Working hours updated successfully!')
    } catch (error) {
      console.error('Error updating working hours:', error)
      alert('Failed to update working hours')
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (id: string, field: string, value: string | boolean) => {
    setWorkingHours(prev => 
      prev.map(hour => 
        hour.id === id 
          ? { ...hour, [field]: value }
          : hour
      )
    )
  }

  const saveAllChanges = async () => {
    setIsSaving(true)
    try {
      const hoursToUpdate = workingHours.map(hour => ({
        day_of_week: hour.day_of_week,
        start_time: hour.newIsClosed ? '00:00:00' : `${hour.newStartTime}:00`,
        end_time: hour.newIsClosed ? '00:00:00' : `${hour.newEndTime}:00`,
        is_closed: hour.newIsClosed
      }))

      const response = await fetch('/api/working-hours', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workingHours: hoursToUpdate
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update working hours')
      }

      await fetchWorkingHours()
      alert('All working hours updated successfully!')
    } catch (error) {
      console.error('Error updating working hours:', error)
      alert('Failed to update working hours')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading working hours...</div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Working Hours</h1>
            <p className="text-gray-600">Manage your barbershop's operating hours</p>
          </div>
          <Button
            onClick={saveAllChanges}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>

        {/* Working Hours Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Weekly Schedule
            </CardTitle>
            <CardDescription>
              Set your operating hours for each day of the week. These will be displayed on the booking form.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {workingHours.map((hour) => (
                <div key={hour.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-24 font-medium">
                      {hour.day_name}
                    </div>
                    
                    {hour.isEditing ? (
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id={`closed-${hour.id}`}
                            checked={hour.newIsClosed}
                            onCheckedChange={(checked) => 
                              handleInputChange(hour.id, 'newIsClosed', checked)
                            }
                          />
                          <Label htmlFor={`closed-${hour.id}`} className="text-sm">
                            Closed
                          </Label>
                        </div>
                        
                        {!hour.newIsClosed && (
                          <div className="flex items-center space-x-2">
                            <Input
                              type="time"
                              value={hour.newStartTime}
                              onChange={(e) => 
                                handleInputChange(hour.id, 'newStartTime', e.target.value)
                              }
                              className="w-32"
                            />
                            <span>to</span>
                            <Input
                              type="time"
                              value={hour.newEndTime}
                              onChange={(e) => 
                                handleInputChange(hour.id, 'newEndTime', e.target.value)
                              }
                              className="w-32"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-gray-600">
                        {hour.formatted_hours}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {hour.isEditing ? (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSave(hour.id)}
                          disabled={isSaving}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCancel(hour.id)}
                          disabled={isSaving}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(hour.id)}
                        disabled={editingId !== null}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Help Text */}
        <Card className="bg-blue-50">
          <CardContent className="pt-6">
            <div className="text-sm text-blue-800">
              <p><strong>Note:</strong> Working hours set here will be displayed on your booking form to help customers choose appropriate appointment times.</p>
              <p className="mt-2">You can mark any day as "Closed" to indicate the barbershop is not operating on that day.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
} 