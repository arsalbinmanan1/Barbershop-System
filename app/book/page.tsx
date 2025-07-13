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
import { CalendarDays, Clock, User, Mail, Phone, Scissors, Star, CheckCircle, AlertCircle, Calendar, Sparkles, Plus, Minus, Zap, Shield, Target, Flame, Crown } from 'lucide-react'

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
    try {
      // Fetch services
      const servicesResponse = await fetch('/api/services')
      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json()
        const activeServices = servicesData.services?.filter((service: Service) => service.active) || []
        setServices(activeServices)
      }

      // Fetch working hours
      const workingHoursResponse = await fetch('/api/working-hours')
      if (workingHoursResponse.ok) {
        const workingHoursData = await workingHoursResponse.json()
        setWorkingHours(workingHoursData.workingHours || [])
        generateTimeSlots(workingHoursData.workingHours || [])
      }
    } catch (error) {
      console.error('Error fetching data:', error)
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
          <h2 className="text-2xl font-bold text-white mb-2">Loading Services...</h2>
          <p className="text-gray-300">Please wait while we fetch available services and time slots</p>
        </div>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4 particle-background">
        <div className="absolute inset-0 cyber-grid opacity-20"></div>
        <Card className="w-full max-w-md text-center animate-rotate-in border-0 shadow-2xl glass-morphism">
          <CardHeader className="pb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 mx-auto mb-8 animate-neon-glow">
              <CheckCircle className="h-12 w-12 text-white" />
            </div>
            <CardTitle className="text-3xl holographic-text">Booking Confirmed!</CardTitle>
            <CardDescription className="text-gray-600 text-lg">
              Your appointment has been successfully booked. We've sent a confirmation email with all the details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setIsSuccess(false)} 
              className="w-full futuristic-button magnetic-hover"
            >
              Book Another Appointment
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center image-overlay particle-background">
        <Image
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
          alt="Professional barbershop interior with vintage chairs and modern equipment"
          fill
          className="object-cover"
          priority
        />
        {/* Fallback background */}
        <div className="absolute inset-0 hero-fallback -z-10" />
        <div className="absolute inset-0 cyber-grid opacity-40"></div>
        
        {/* Floating Neon Elements */}
        <div className="absolute top-16 left-16 w-4 h-4 bg-amber-600 rounded-full animate-particle-float opacity-70" />
        <div className="absolute top-32 right-24 w-3 h-3 bg-yellow-700 rounded-full animate-particle-float opacity-60" style={{animationDelay: '1s'}} />
        <div className="absolute bottom-24 left-12 w-2 h-2 bg-orange-600 rounded-full animate-particle-float opacity-80" style={{animationDelay: '2s'}} />
        <div className="absolute bottom-32 right-16 w-5 h-5 bg-amber-700 rounded-full animate-particle-float opacity-50" style={{animationDelay: '3s'}} />
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="animate-float mb-8">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full glass-morphism animate-neon-glow">
              <Calendar className="h-12 w-12 text-amber-500" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-8 text-shadow animate-fade-in-scale">
            Book Your <span className="holographic-text">Appointment</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 max-w-4xl mx-auto animate-fade-in-up stagger-1">
            Schedule your visit with our <span className="holographic-text font-semibold">expert barbers</span>. 
            Choose your preferred services, date, and time for the perfect grooming experience.
          </p>
        </div>
      </section>

      {/* Booking Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        <div className="absolute inset-0 bg-pattern-grid opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Services Showcase */}
            <div className="animate-fade-in-left">
              <div className="mb-12">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-8 animate-rotate-in">
                  <Sparkles className="h-10 w-10 text-white" />
                </div>
                <h2 className="text-4xl font-bold text-white mb-6 animate-fade-in-scale">
                  Choose Your <span className="holographic-text">Services</span>
                </h2>
                <p className="text-gray-300 text-lg">
                  Select multiple services to create your perfect grooming experience. Mix and match to save time.
                </p>
              </div>
              
              <div className="space-y-4">
                {services.map((service, index) => (
                  <Card 
                    key={service.id} 
                    className={`magnetic-hover cursor-pointer transition-all duration-300 animate-fade-in-scale stagger-${index + 1} border-0 shadow-xl ${
                      selectedServices.includes(service.id) 
                        ? 'neon-border bg-gradient-to-br from-cyan-50 to-blue-50 animate-neon-glow' 
                        : 'glass-morphism hover:shadow-2xl'
                    }`}
                    onClick={() => toggleService(service.id)}
                  >
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                            selectedServices.includes(service.id) 
                              ? 'bg-gradient-to-br from-cyan-400 to-blue-600 animate-neon-glow' 
                              : 'bg-gray-700 border border-gray-600'
                          } transition-all duration-300`}>
                            {selectedServices.includes(service.id) ? (
                              <CheckCircle className="h-8 w-8 text-white" />
                            ) : (
                              <Scissors className="h-8 w-8 text-gray-300" />
                            )}
                          </div>
                          <div>
                            <CardTitle className={`text-xl ${
                              selectedServices.includes(service.id) ? 'holographic-text' : 'text-white'
                            }`}>
                              {service.name}
                            </CardTitle>
                            <CardDescription className="text-gray-300 text-base">
                              {service.description}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`text-3xl font-bold ${
                            selectedServices.includes(service.id) 
                              ? 'text-transparent bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text' 
                              : 'text-white'
                          }`}>
                            ${service.price}
                          </div>
                          <div className="text-sm text-gray-400 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {service.duration_minutes} min
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    {service.features && (
                      <CardContent className="pt-0">
                        <div className="flex flex-wrap gap-2">
                          {service.features.map((feature, idx) => (
                            <span 
                              key={idx} 
                              className={`px-3 py-1 text-xs rounded-full ${
                                selectedServices.includes(service.id) 
                                  ? 'bg-gradient-to-r from-cyan-100 to-blue-100 text-cyan-600' 
                                  : 'bg-gray-700 text-gray-300'
                              }`}
                            >
                              {feature}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>

              {/* Enhanced Selected Services Summary */}
              {selectedServices.length > 0 && (
                <Card className="mt-8 border-0 shadow-2xl energy-field animate-fade-in-scale">
                  <CardHeader>
                    <CardTitle className="text-transparent bg-gradient-to-r from-amber-500 to-yellow-600 bg-clip-text flex items-center text-xl">
                      <CheckCircle className="h-6 w-6 mr-3 text-amber-500" />
                      Selected Services
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 mb-6">
                      {getSelectedServicesDetails().map((service) => (
                        <div key={service.id} className="flex justify-between text-base font-medium">
                          <span className="text-gray-300">{service.name}</span>
                          <span className="text-amber-500">${service.price}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-600 pt-4">
                      <div className="flex justify-between font-bold text-lg">
                        <span className="text-gray-300">Total: {getTotalDuration()} minutes</span>
                        <span className="text-transparent bg-gradient-to-r from-amber-500 to-yellow-600 bg-clip-text">${getTotalPrice()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* Enhanced Quick Info */}
              <div className="mt-12 glass-morphism p-8 rounded-2xl shadow-2xl animate-fade-in-scale stagger-6">
                <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
                  <Star className="h-6 w-6 text-amber-500 mr-3" />
                  <span className="holographic-text">Why Book With Us?</span>
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center text-gray-300">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 flex items-center justify-center mr-4">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-lg">Instant confirmation via email</span>
                  </div>
                  <div className="flex items-center text-gray-300">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-600 to-red-700 flex items-center justify-center mr-4">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-lg">24-hour reminder notifications</span>
                  </div>
                  <div className="flex items-center text-gray-300">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-600 to-amber-700 flex items-center justify-center mr-4">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-lg">Easy rescheduling options</span>
                  </div>
                  <div className="flex items-center text-gray-300">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-700 to-yellow-800 flex items-center justify-center mr-4">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-lg">Premium products included</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Booking Form */}
            <div className="animate-fade-in-right">
              <Card className="border-0 shadow-2xl glass-morphism">
                <CardHeader className="pb-8">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 flex items-center justify-center animate-neon-glow">
                      <CalendarDays className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-3xl text-white">
                        Book Your <span className="holographic-text">Appointment</span>
                      </CardTitle>
                      <CardDescription className="text-gray-300 text-lg">
                        Fill out the form below to schedule your visit
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                    {/* Personal Information */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-white flex items-center">
                        <User className="h-6 w-6 mr-3 text-amber-500" />
                        Personal Information
                      </h3>
                      
                      <div className="space-y-6">
                        <div>
                          <Label htmlFor="customerName" className="text-sm font-medium text-gray-300 mb-2 block">
                            Full Name *
                          </Label>
                          <Input
                            id="customerName"
                            {...register('customerName')}
                            className={`${errors.customerName ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-800 text-white`}
                            placeholder="Enter your full name"
                          />
                          {errors.customerName && (
                            <p className="mt-2 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {errors.customerName.message}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label htmlFor="email" className="text-sm font-medium text-gray-300 mb-2 block">
                              Email Address *
                            </Label>
                            <Input
                              id="email"
                              type="email"
                              {...register('email')}
                              className={`${errors.email ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-800 text-white`}
                              placeholder="your@email.com"
                            />
                            {errors.email && (
                              <p className="mt-2 text-sm text-red-600 flex items-center">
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
                              className={`${errors.phone ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-800 text-white`}
                              placeholder="(555) 123-4567"
                            />
                            {errors.phone && (
                              <p className="mt-2 text-sm text-red-600 flex items-center">
                                <AlertCircle className="h-4 w-4 mr-1" />
                                {errors.phone.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Service Selection */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-white flex items-center">
                        <Scissors className="h-6 w-6 mr-3 text-amber-500" />
                        Service Selection
                      </h3>
                      
                      <div>
                        <Label className="text-sm font-medium text-gray-300 mb-3 block">
                          Choose Services * (Select multiple services)
                        </Label>
                        <div className="mt-3 space-y-3 max-h-64 overflow-y-auto border-2 border-gray-600 rounded-xl p-4 glass-morphism">
                          {services.map((service) => (
                                                          <label 
                                key={service.id}
                                className="flex items-center space-x-4 cursor-pointer hover:bg-gray-700/50 p-3 rounded-lg transition-colors"
                              >
                                <Checkbox
                                  checked={selectedServices.includes(service.id)}
                                  onCheckedChange={() => toggleService(service.id)}
                                  className="w-5 h-5"
                                />
                                <div className="flex-1 flex justify-between">
                                  <span className="text-base font-medium text-white">{service.name}</span>
                                  <span className="text-base text-amber-500">${service.price} ({service.duration_minutes}min)</span>
                                </div>
                              </label>
                          ))}
                        </div>
                        {errors.services && (
                          <p className="mt-2 text-sm text-red-600 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-1" />
                            {errors.services.message}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Date & Time */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-white flex items-center">
                        <Clock className="h-6 w-6 mr-3 text-amber-500" />
                        Date & Time
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="appointmentDate" className="text-sm font-medium text-gray-300 mb-2 block">
                            Preferred Date *
                          </Label>
                          <Input
                            id="appointmentDate"
                            type="date"
                            {...register('appointmentDate')}
                            className={`${errors.appointmentDate ? 'border-red-500' : 'border-gray-600'} focus:border-amber-500 focus:ring-amber-500 h-12 text-base bg-gray-800 text-white`}
                            min={new Date().toISOString().split('T')[0]}
                          />
                          {errors.appointmentDate && (
                            <p className="mt-2 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {errors.appointmentDate.message}
                            </p>
                          )}
                          {/* Closed Day Warning */}
                          {watchedDate && isDateClosed(watchedDate) && (
                            <p className="mt-2 text-sm text-yellow-600 flex items-center animate-pulse">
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
                            className={`w-full h-12 px-4 py-2 text-base border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-gray-800 text-white ${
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
                            <p className="mt-2 text-sm text-red-600 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              {errors.appointmentTime.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      disabled={isLoading || selectedServices.length === 0 || (watchedDate ? isDateClosed(watchedDate) : false)}
                      className="w-full futuristic-button magnetic-hover py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? (
                        <div className="flex items-center justify-center">
                          <div className="loading-dots">Booking your appointment</div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          <Calendar className="mr-3 h-6 w-6" />
                          Book Appointment {selectedServices.length > 0 && `($${getTotalPrice()})`}
                        </div>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Testimonials */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        <div className="absolute inset-0 cyber-grid opacity-30"></div>
        
        {/* Floating Neon Elements */}
        <div className="absolute top-16 left-16 w-4 h-4 bg-yellow-500 rounded-full animate-particle-float opacity-70" />
        <div className="absolute top-32 right-24 w-3 h-3 bg-orange-500 rounded-full animate-particle-float opacity-60" style={{animationDelay: '1s'}} />
        <div className="absolute bottom-24 left-12 w-2 h-2 bg-amber-500 rounded-full animate-particle-float opacity-80" style={{animationDelay: '2s'}} />
        <div className="absolute bottom-32 right-16 w-5 h-5 bg-yellow-600 rounded-full animate-particle-float opacity-50" style={{animationDelay: '3s'}} />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-600 mb-6 animate-rotate-in animate-neon-glow">
              <Star className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-4 animate-fade-in-scale">
              What Our <span className="holographic-text">Customers Say</span>
            </h2>
            <p className="text-gray-300 text-lg animate-fade-in-up stagger-1">
              Real reviews from satisfied customers
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {quickTestimonials.map((testimonial, index) => (
              <Card key={index} className={`magnetic-hover animate-fade-in-scale stagger-${index + 1} border-0 shadow-2xl glass-morphism energy-field neon-border`}>
                <CardContent className="p-8">
                  <div className="flex items-center space-x-1 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current animate-pulse" />
                    ))}
                  </div>
                  <p className="text-gray-300 italic mb-6 text-lg">"{testimonial.comment}"</p>
                  <div className="font-bold text-white text-lg">{testimonial.name}</div>
                  <div className="text-sm text-cyan-400 font-medium">{testimonial.service}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

// Services and time slots are now fetched from the database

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