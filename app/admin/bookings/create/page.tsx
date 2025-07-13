'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AdminLayout } from '@/components/AdminLayout'
import { CalendarDays, Clock, User, Mail, Phone, Scissors, Star, CheckCircle, AlertCircle, ArrowLeft, UserPlus } from 'lucide-react'

const adminBookingSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  services: z.array(z.string()).min(1, 'Please select at least one service'),
  appointmentDate: z.string().min(1, 'Please select a date'),
  appointmentTime: z.string().min(1, 'Please select a time'),
  notes: z.string().optional(),
  discountAmount: z.number().min(0).optional()
})

type AdminBookingFormData = z.infer<typeof adminBookingSchema>

interface Service {
  id: string
  name: string
  description: string
  price: number
  duration_minutes: number
  active: boolean
}

interface WorkingHour {
  id: string
  day_of_week: number
  day_name: string
  start_time: string
  end_time: string
  is_closed: boolean
  formatted_hours: string
}

export default function AdminCreateBookingPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([])
  const [timeSlots, setTimeSlots] = useState<string[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [loadingError, setLoadingError] = useState<string | null>(null)
  const router = useRouter()

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<AdminBookingFormData>({
    resolver: zodResolver(adminBookingSchema),
    defaultValues: {
      services: [],
      discountAmount: 0
    }
  })

  const watchedServices = watch('services')
  const watchedDate = watch('appointmentDate')

  useEffect(() => {
    fetchData()
  }, [])

  // Regenerate time slots when date changes
  useEffect(() => {
    if (workingHours.length > 0 && watchedDate) {
      generateTimeSlots(workingHours, watchedDate)
    }
  }, [watchedDate, workingHours])

  const fetchData = async () => {
    setIsLoadingData(true)
    setLoadingError(null)
    
    try {
      let hasErrors = false
      let errorMessages: string[] = []

      // Fetch services
      const servicesResponse = await fetch('/api/services')
      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json()
        const activeServices = servicesData.services?.filter((service: Service) => service.active) || []
        setServices(activeServices)
      } else {
        hasErrors = true
        const errorData = await servicesResponse.text()
        errorMessages.push(`Services: ${servicesResponse.status} - ${errorData}`)
      }

      // Fetch working hours
      const workingHoursResponse = await fetch('/api/working-hours')
      if (workingHoursResponse.ok) {
        const workingHoursData = await workingHoursResponse.json()
        setWorkingHours(workingHoursData.workingHours || [])
        generateTimeSlots(workingHoursData.workingHours || [])
      } else {
        hasErrors = true
        const errorData = await workingHoursResponse.text()
        errorMessages.push(`Working Hours: ${workingHoursResponse.status} - ${errorData}`)
      }

      if (hasErrors) {
        setLoadingError(errorMessages.join('; '))
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      setLoadingError(`Network error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsLoadingData(false)
    }
  }

  const generateTimeSlots = (hours: WorkingHour[], selectedDate?: string) => {
    const slots: string[] = []
    
    if (!selectedDate) {
      setTimeSlots(slots)
      return
    }

    const selectedDateObj = new Date(selectedDate)
    const dayOfWeek = selectedDateObj.getDay()
    const todayHours = hours.find(h => h.day_of_week === dayOfWeek)

    if (!todayHours || todayHours.is_closed) {
      setTimeSlots(slots)
      return
    }

    const startTime = todayHours.start_time
    const endTime = todayHours.end_time
    
    const start = new Date(`2000-01-01T${startTime}`)
    const end = new Date(`2000-01-01T${endTime}`)
    
    const current = new Date(start)
    while (current < end) {
      slots.push(current.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }))
      current.setMinutes(current.getMinutes() + 30)
    }
    
    setTimeSlots(slots)
  }

  const toggleService = (serviceId: string) => {
    const currentServices = watchedServices || []
    const updatedServices = currentServices.includes(serviceId)
      ? currentServices.filter(id => id !== serviceId)
      : [...currentServices, serviceId]
    
    setValue('services', updatedServices)
  }

  const getSelectedServicesDetails = () => {
    const currentServices = watchedServices || []
    return services.filter(service => currentServices.includes(service.id))
  }

  const getTotalPrice = () => {
    return getSelectedServicesDetails().reduce((total, service) => total + service.price, 0)
  }

  const getTotalDuration = () => {
    return getSelectedServicesDetails().reduce((total, service) => total + service.duration_minutes, 0)
  }

  const isDateClosed = (selectedDate: string) => {
    const selectedDateObj = new Date(selectedDate)
    const dayOfWeek = selectedDateObj.getDay()
    const todayHours = workingHours.find(h => h.day_of_week === dayOfWeek)
    return !todayHours || todayHours.is_closed
  }

  const getClosedDayMessage = (selectedDate: string) => {
    const selectedDateObj = new Date(selectedDate)
    const dayOfWeek = selectedDateObj.getDay()
    const todayHours = workingHours.find(h => h.day_of_week === dayOfWeek)
    
    if (!todayHours || todayHours.is_closed) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      return `We are closed on ${dayNames[dayOfWeek]}s`
    }
    
    return ''
  }

  const onSubmit = async (data: AdminBookingFormData) => {
    setIsLoading(true)
    
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName: data.customerName,
          email: data.email,
          phone: data.phone,
          services: data.services,
          appointmentDate: data.appointmentDate,
          appointmentTime: data.appointmentTime,
          notes: data.notes,
          discountAmount: data.discountAmount || 0,
          isAdminBooking: true // Flag to indicate this is an admin booking
        }),
      })

      if (response.ok) {
        setIsSuccess(true)
        reset()
        // Redirect to bookings page after 2 seconds
        setTimeout(() => {
          router.push('/admin/bookings')
        }, 2000)
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create booking')
      }
    } catch (error) {
      console.error('Error creating booking:', error)
      alert('Failed to create booking. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoadingData) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 mb-4 animate-spin">
              <CalendarDays className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Loading Services...</h2>
            <p className="text-gray-600">Please wait while we fetch available services and time slots</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  if (loadingError) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center max-w-md">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-red-600 to-red-700 mb-4">
              <AlertCircle className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Unable to Load Services</h2>
            <p className="text-gray-600 mb-4">There was an error loading the booking system.</p>
            <Button onClick={() => {
              setLoadingError(null)
              fetchData()
            }}>
              Try Again
            </Button>
          </div>
        </div>
      </AdminLayout>
    )
  }

  if (isSuccess) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <Card className="w-full max-w-md text-center">
            <CardHeader className="pb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Booking Created!</CardTitle>
              <CardDescription className="text-gray-600 text-base mt-2">
                Walk-in booking has been successfully created. Redirecting to bookings page...
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => router.push('/admin/bookings')}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Bookings</span>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create Walk-in Booking</h1>
            <p className="text-gray-600">Create a new booking for walk-in clients</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-blue-600" />
                  <span>Customer Information</span>
                </CardTitle>
                <CardDescription>
                  Enter the customer's contact details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="customerName" className="text-sm font-medium text-gray-700">
                    Full Name *
                  </Label>
                  <Input
                    id="customerName"
                    type="text"
                    {...register('customerName')}
                    className="mt-1"
                    placeholder="Enter customer's full name"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-sm text-red-600">{errors.customerName.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email Address *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...register('email')}
                    className="mt-1"
                    placeholder="customer@email.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone" className="text-sm font-medium text-gray-700">
                    Phone Number *
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...register('phone')}
                    className="mt-1"
                    placeholder="(555) 123-4567"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
                    Notes (Optional)
                  </Label>
                  <textarea
                    id="notes"
                    {...register('notes')}
                    rows={3}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder="Any special notes or requests..."
                  />
                </div>

                <div>
                  <Label htmlFor="discountAmount" className="text-sm font-medium text-gray-700">
                    Discount Amount ($)
                  </Label>
                  <Input
                    id="discountAmount"
                    type="number"
                    min="0"
                    step="0.01"
                    {...register('discountAmount', { valueAsNumber: true })}
                    className="mt-1"
                    placeholder="0.00"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Services Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Scissors className="h-5 w-5 text-blue-600" />
                  <span>Select Services</span>
                </CardTitle>
                <CardDescription>
                  Choose the services for this appointment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {services.map((service) => (
                    <div
                      key={service.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                        (watchedServices || []).includes(service.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleService(service.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                            (watchedServices || []).includes(service.id)
                              ? 'bg-blue-600 border-blue-600'
                              : 'border-gray-300'
                          }`}>
                            {(watchedServices || []).includes(service.id) && (
                              <CheckCircle className="h-3 w-3 text-white" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{service.name}</h3>
                            <p className="text-sm text-gray-500">{service.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">${service.price}</p>
                          <p className="text-sm text-gray-500">{service.duration_minutes} min</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {errors.services && (
                  <p className="mt-2 text-sm text-red-600">{errors.services.message}</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Date and Time Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CalendarDays className="h-5 w-5 text-blue-600" />
                <span>Select Date & Time</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="appointmentDate" className="text-sm font-medium text-gray-700">
                    Appointment Date *
                  </Label>
                  <Input
                    id="appointmentDate"
                    type="date"
                    {...register('appointmentDate')}
                    className="mt-1"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.appointmentDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.appointmentDate.message}</p>
                  )}
                  {watchedDate && isDateClosed(watchedDate) && (
                    <p className="mt-1 text-sm text-red-600">
                      {getClosedDayMessage(watchedDate)}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="appointmentTime" className="text-sm font-medium text-gray-700">
                    Appointment Time *
                  </Label>
                  <select
                    id="appointmentTime"
                    {...register('appointmentTime')}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    disabled={!watchedDate || isDateClosed(watchedDate)}
                  >
                    <option value="">Select time...</option>
                    {timeSlots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                  {errors.appointmentTime && (
                    <p className="mt-1 text-sm text-red-600">{errors.appointmentTime.message}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Booking Summary */}
          {(watchedServices || []).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Selected Services:</h4>
                    {getSelectedServicesDetails().map((service) => (
                      <div key={service.id} className="flex justify-between text-sm">
                        <span>{service.name}</span>
                        <span>${service.price}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-medium">
                      <span>Subtotal:</span>
                      <span>${getTotalPrice()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Total Duration:</span>
                      <span>{getTotalDuration()} minutes</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/admin/bookings')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading || (watchedServices || []).length === 0}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating Booking...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Create Booking
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
} 