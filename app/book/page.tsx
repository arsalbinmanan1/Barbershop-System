'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { CalendarDays, Clock, User, Mail, Phone, Scissors, Star, CheckCircle, AlertCircle, Calendar, Sparkles } from 'lucide-react'

const bookingSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  services: z.array(z.string()).min(1, 'Please select at least one service'),
  appointmentDate: z.string().min(1, 'Please select a date'),
  appointmentTime: z.string().min(1, 'Please select a time')
})

type BookingFormData = z.infer<typeof bookingSchema>

interface Service {
  id: string
  name: string
  description: string
  price: number
  duration_minutes: number
  active: boolean
  features?: string[]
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

export default function BookPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [workingHours, setWorkingHours] = useState<WorkingHour[]>([])
  const [timeSlots, setTimeSlots] = useState<string[]>([])
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [loadingError, setLoadingError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      services: []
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
      console.log('Fetching services...')
      const servicesResponse = await fetch('/api/services')
      console.log('Services response status:', servicesResponse.status)
      
      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json()
        console.log('Services data:', servicesData)
        const activeServices = servicesData.services?.filter((service: Service) => service.active) || []
        setServices(activeServices)
        console.log('Active services:', activeServices.length)
      } else {
        hasErrors = true
        const errorData = await servicesResponse.text()
        console.error('Services API error:', errorData)
        errorMessages.push(`Services: ${servicesResponse.status} - ${errorData}`)
      }

      // Fetch working hours
      console.log('Fetching working hours...')
      const workingHoursResponse = await fetch('/api/working-hours')
      console.log('Working hours response status:', workingHoursResponse.status)
      
      if (workingHoursResponse.ok) {
        const workingHoursData = await workingHoursResponse.json()
        console.log('Working hours data:', workingHoursData)
        setWorkingHours(workingHoursData.workingHours || [])
        generateTimeSlots(workingHoursData.workingHours || [])
      } else {
        hasErrors = true
        const errorData = await workingHoursResponse.text()
        console.error('Working hours API error:', errorData)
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
    
    // Determine the day of the week for the selected date
    let dayOfWeek = 1 // Default to Monday
    if (selectedDate) {
      const date = new Date(selectedDate)
      dayOfWeek = date.getDay() // 0 = Sunday, 1 = Monday, etc.
    }
    
    // Find working hours for the specific day
    const dayHours = hours.find(h => h.day_of_week === dayOfWeek)
    
    if (dayHours && !dayHours.is_closed) {
      const startTime = dayHours.start_time
      const endTime = dayHours.end_time
      
      const startHour = parseInt(startTime.split(':')[0])
      const startMinute = parseInt(startTime.split(':')[1])
      const endHour = parseInt(endTime.split(':')[0])
      const endMinute = parseInt(endTime.split(':')[1])
      
      // Generate 30-minute slots
      let currentHour = startHour
      let currentMinute = startMinute
      
      while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
        const time12 = currentHour === 0 ? 12 : currentHour > 12 ? currentHour - 12 : currentHour
        const ampm = currentHour < 12 ? 'AM' : 'PM'
        const displayTime = currentHour === 0 ? 12 : time12
        const displayMinute = currentMinute.toString().padStart(2, '0')
        
        slots.push(`${displayTime}:${displayMinute} ${ampm}`)
        
        // Increment by 30 minutes
        currentMinute += 30
        if (currentMinute >= 60) {
          currentMinute = 0
          currentHour += 1
        }
      }
    } else {
      // Day is closed or no working hours found
      // Check if we have any working hours at all
      const anyOpenDay = hours.find(h => !h.is_closed)
      if (anyOpenDay) {
        // Generate slots based on a typical working day
        const startHour = parseInt(anyOpenDay.start_time.split(':')[0])
        const endHour = parseInt(anyOpenDay.end_time.split(':')[0])
        
        for (let hour = startHour; hour < endHour; hour++) {
          const time12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
          const ampm = hour < 12 ? 'AM' : 'PM'
          const displayTime = hour === 0 ? 12 : time12
          
          slots.push(`${displayTime}:00 ${ampm}`)
          slots.push(`${displayTime}:30 ${ampm}`)
        }
      } else {
        // Complete fallback
        setTimeSlots([
          '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
          '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
          '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM', '5:30 PM'
        ])
        return
      }
    }
    
    setTimeSlots(slots)
  }

  const toggleService = (serviceId: string) => {
    const isSelected = selectedServices.includes(serviceId)
    let newSelectedServices: string[]

    if (isSelected) {
      newSelectedServices = selectedServices.filter(id => id !== serviceId)
    } else {
      newSelectedServices = [...selectedServices, serviceId]
    }

    setSelectedServices(newSelectedServices)
    setValue('services', newSelectedServices)
  }

  const getSelectedServicesDetails = () => {
    return services.filter(service => selectedServices.includes(service.id))
  }

  const getTotalPrice = () => {
    return getSelectedServicesDetails().reduce((total, service) => total + service.price, 0)
  }

  const getTotalDuration = () => {
    return getSelectedServicesDetails().reduce((total, service) => total + service.duration_minutes, 0)
  }

  const isDateClosed = (selectedDate: string) => {
    if (!selectedDate || workingHours.length === 0) return false
    
    const date = new Date(selectedDate)
    const dayOfWeek = date.getDay()
    const dayHours = workingHours.find(h => h.day_of_week === dayOfWeek)
    
    return !dayHours || dayHours.is_closed
  }

  const getClosedDayMessage = (selectedDate: string) => {
    if (!selectedDate || workingHours.length === 0) return ""
    
    const date = new Date(selectedDate)
    const dayOfWeek = date.getDay()
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const dayName = dayNames[dayOfWeek]
    
    const dayHours = workingHours.find(h => h.day_of_week === dayOfWeek)
    
    if (!dayHours || dayHours.is_closed) {
      return `We're closed on ${dayName}s. Please select a different date.`
    }
    
    return ""
  }

  const onSubmit = async (data: BookingFormData) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: data.customerName,
          email: data.email,
          phone: data.phone,
          services: getSelectedServicesDetails().map(s => s.name),
          preferredDate: data.appointmentDate,
          preferredTime: data.appointmentTime,
          totalPrice: getTotalPrice(),
          totalDuration: getTotalDuration()
        }),
      })

      if (response.ok) {
        setIsSuccess(true)
        reset()
        setSelectedServices([])
        setTimeout(() => setIsSuccess(false), 5000)
      } else {
        throw new Error('Failed to book appointment')
      }
    } catch (error) {
      console.error('Error booking appointment:', error)
      alert('Failed to book appointment. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-4 animate-spin">
            <Calendar className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Loading Services...</h2>
          <p className="text-gray-300">Please wait while we fetch available services and time slots</p>
        </div>
      </div>
    )
  }

  if (loadingError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-red-600 to-red-700 mb-4">
            <AlertCircle className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">Unable to Load Services</h2>
          <p className="text-gray-300 mb-4">We're having trouble connecting to our booking system. This might be due to a configuration issue.</p>
          <details className="text-left bg-gray-800 rounded-lg p-4 mb-4">
            <summary className="text-amber-400 cursor-pointer">Technical Details</summary>
            <pre className="text-red-300 text-sm mt-2 whitespace-pre-wrap break-words">{loadingError}</pre>
          </details>
          <Button 
            onClick={() => {
              setLoadingError(null)
              fetchData()
            }}
            className="bg-gradient-to-r from-amber-600 to-yellow-700 hover:from-amber-700 hover:to-yellow-800"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center border-0 shadow-2xl">
          <CardHeader className="pb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 mx-auto mb-6">
              <CheckCircle className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
            </div>
            <CardTitle className="text-2xl sm:text-3xl font-bold text-gray-900">Booking Confirmed!</CardTitle>
            <CardDescription className="text-gray-600 text-base sm:text-lg mt-2">
              Your appointment has been successfully booked. We've sent a confirmation email with all the details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setIsSuccess(false)} 
              className="w-full h-12 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-white font-medium"
            >
              Book Another Appointment
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Mobile-optimized Hero Section */}
      <section className="relative min-h-[50vh] sm:min-h-[60vh] flex items-center justify-center">
        <Image
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
          alt="Professional barbershop interior"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/50" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <div className="mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-4">
              <Calendar className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
            </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold mb-4 sm:mb-6">
            Book Your <span className="text-amber-500">Appointment</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-200 max-w-2xl mx-auto">
            Schedule your visit with our expert barbers. Choose your services and preferred time.
          </p>
        </div>
      </section>

      {/* Mobile-first Booking Section */}
      <section className="py-8 sm:py-12 lg:py-20 bg-gradient-to-br from-gray-900 to-black">
        <div className="max-w-6xl mx-auto px-4">
          {/* Services Section - Mobile First */}
          <div className="mb-8 sm:mb-12">
            <div className="mb-6 sm:mb-8 text-center">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">
                Choose Your <span className="text-amber-500">Services</span>
              </h2>
              <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto">
                Select multiple services to create your perfect grooming experience
              </p>
            </div>
            
            {/* Service Cards - Mobile Optimized */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((service) => (
                <Card 
                  key={service.id} 
                  className={`cursor-pointer transition-all duration-300 ${
                    selectedServices.includes(service.id) 
                      ? 'ring-2 ring-amber-500 bg-amber-50 border-amber-200' 
                      : 'bg-gray-800 border-gray-700 hover:bg-gray-750'
                  }`}
                  onClick={() => toggleService(service.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center ${
                          selectedServices.includes(service.id) 
                            ? 'bg-amber-500' 
                            : 'bg-gray-700'
                        } transition-colors`}>
                          {selectedServices.includes(service.id) ? (
                            <CheckCircle className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                          ) : (
                            <Scissors className="h-6 w-6 sm:h-7 sm:w-7 text-gray-300" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className={`text-lg sm:text-xl ${
                            selectedServices.includes(service.id) ? 'text-amber-700' : 'text-white'
                          }`}>
                            {service.name}
                          </CardTitle>
                          <CardDescription className={`text-sm ${
                            selectedServices.includes(service.id) ? 'text-amber-600' : 'text-gray-300'
                          } mt-1`}>
                            {service.description}
                          </CardDescription>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className={`text-2xl font-bold ${
                        selectedServices.includes(service.id) ? 'text-amber-700' : 'text-white'
                      }`}>
                        ${service.price}
                      </div>
                      <div className="text-sm text-gray-400 flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {service.duration_minutes} min
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>

            {/* Selected Services Summary - Mobile Optimized */}
            {selectedServices.length > 0 && (
              <Card className="mt-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-amber-800 flex items-center text-lg sm:text-xl">
                    <CheckCircle className="h-5 w-5 mr-2" />
                    Selected Services
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {getSelectedServicesDetails().map((service) => (
                      <div key={service.id} className="flex justify-between text-sm sm:text-base">
                        <span className="text-gray-700">{service.name}</span>
                        <span className="text-amber-700 font-medium">${service.price}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-amber-200 pt-3">
                    <div className="flex justify-between font-bold text-base sm:text-lg">
                      <span className="text-gray-700">Total: {getTotalDuration()} min</span>
                      <span className="text-amber-700">${getTotalPrice()}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Booking Form - Mobile Optimized */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 flex items-center justify-center">
                  <CalendarDays className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                </div>
                <div>
                  <CardTitle className="text-xl sm:text-2xl text-white">
                    Book Your Appointment
                  </CardTitle>
                  <CardDescription className="text-gray-300 text-sm sm:text-base">
                    Fill out the form below to schedule your visit
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center">
                    <User className="h-5 w-5 mr-2 text-amber-500" />
                    Personal Information
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="customerName" className="text-sm font-medium text-gray-300 mb-2 block">
                        Full Name *
                      </Label>
                      <Input
                        id="customerName"
                        {...register('customerName')}
                        className={`${errors.customerName ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-700 text-white`}
                        placeholder="Enter your full name"
                      />
                      {errors.customerName && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.customerName.message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="email" className="text-sm font-medium text-gray-300 mb-2 block">
                          Email Address *
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          {...register('email')}
                          className={`${errors.email ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-700 text-white`}
                          placeholder="your@email.com"
                        />
                        {errors.email && (
                          <p className="mt-1 text-sm text-red-400 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.email.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="phone" className="text-sm font-medium text-gray-300 mb-2 block">
                          Phone Number *
                        </Label>
                        <Input
                          id="phone"
                          type="tel"
                          {...register('phone')}
                          className={`${errors.phone ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-700 text-white`}
                          placeholder="(555) 123-4567"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-sm text-red-400 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.phone.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Service Selection in Form */}
                <div className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center">
                    <Scissors className="h-5 w-5 mr-2 text-amber-500" />
                    Service Selection
                  </h3>
                  
                  <div>
                    <Label className="text-sm font-medium text-gray-300 mb-3 block">
                      Choose Services * (Select above or check below)
                    </Label>
                    <div className="mt-3 space-y-3 max-h-48 overflow-y-auto border border-gray-600 rounded-lg p-3 bg-gray-700">
                      {services.map((service) => (
                        <label 
                          key={service.id}
                          className="flex items-center space-x-3 cursor-pointer hover:bg-gray-600 p-2 rounded transition-colors min-h-[44px]"
                        >
                          <Checkbox
                            checked={selectedServices.includes(service.id)}
                            onCheckedChange={() => toggleService(service.id)}
                            className="w-5 h-5"
                          />
                          <div className="flex-1 flex flex-col sm:flex-row sm:justify-between sm:items-center">
                            <span className="text-sm sm:text-base font-medium text-white">{service.name}</span>
                            <span className="text-sm text-amber-400">${service.price} ({service.duration_minutes}min)</span>
                          </div>
                        </label>
                      ))}
                    </div>
                    {errors.services && (
                      <p className="mt-2 text-sm text-red-400 flex items-center">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        {errors.services.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Date & Time */}
                <div className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold text-white flex items-center">
                    <Clock className="h-5 w-5 mr-2 text-amber-500" />
                    Date & Time
                  </h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="appointmentDate" className="text-sm font-medium text-gray-300 mb-2 block">
                        Preferred Date *
                      </Label>
                      <Input
                        id="appointmentDate"
                        type="date"
                        {...register('appointmentDate')}
                        className={`${errors.appointmentDate ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-700 text-white`}
                        min={new Date().toISOString().split('T')[0]}
                      />
                      {errors.appointmentDate && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.appointmentDate.message}
                        </p>
                      )}
                      {watchedDate && isDateClosed(watchedDate) && (
                        <p className="mt-1 text-sm text-yellow-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {getClosedDayMessage(watchedDate)}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="appointmentTime" className="text-sm font-medium text-gray-300 mb-2 block">
                        Preferred Time *
                      </Label>
                      <select
                        id="appointmentTime"
                        {...register('appointmentTime')}
                        className={`w-full h-12 px-3 py-2 text-base border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-700 text-white ${
                          errors.appointmentTime ? 'border-red-500' : 'border-gray-600'
                        }`}
                      >
                        <option value="">Select time</option>
                        {timeSlots.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                      {errors.appointmentTime && (
                        <p className="mt-1 text-sm text-red-400 flex items-center">
                          <AlertCircle className="h-4 w-4 mr-1" />
                          {errors.appointmentTime.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  disabled={isLoading || selectedServices.length === 0 || (watchedDate ? isDateClosed(watchedDate) : false)}
                  className="w-full h-12 sm:h-14 bg-gradient-to-r from-amber-600 to-yellow-700 hover:from-amber-700 hover:to-yellow-800 text-white text-base sm:text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Booking your appointment...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <Calendar className="mr-2 h-5 w-5" />
                      Book Appointment {selectedServices.length > 0 && `($${getTotalPrice()})`}
                    </div>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Mobile-Optimized Testimonials */}
          <section className="mt-12 sm:mt-16">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                What Our <span className="text-amber-500">Customers Say</span>
              </h2>
              <p className="text-gray-300 text-base sm:text-lg">
                Real reviews from satisfied customers
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {quickTestimonials.map((testimonial, index) => (
                <Card key={index} className="bg-gray-800 border-gray-700">
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center space-x-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-gray-300 italic mb-4 text-sm sm:text-base">"{testimonial.comment}"</p>
                    <div className="font-bold text-white text-sm sm:text-base">{testimonial.name}</div>
                    <div className="text-xs sm:text-sm text-amber-400 font-medium">{testimonial.service}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  )
}

const quickTestimonials = [
  {
    name: 'Mike Rodriguez',
    service: 'Classic Haircut',
    comment: 'Best haircut I\'ve ever had! The attention to detail is amazing.'
  },
  {
    name: 'Alex Johnson',
    service: 'Hot Towel Shave',
    comment: 'Incredible experience. Felt like a king! Will be back for sure.'
  },
  {
    name: 'Chris Davis',
    service: 'Full Service',
    comment: 'The online booking made it so easy. Great service from start to finish.'
  }
] 