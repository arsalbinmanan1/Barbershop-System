import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scissors, Clock, Users, Star, CheckCircle, Calendar, Award, Sparkles, ArrowRight, Play, Zap, Shield, Target, Flame } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-black">
      {/* Hero Section with Background - Fixed navbar overlap */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 image-overlay particle-background">
        {/* Background Image */}
        <Image
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80"
          alt="Professional barbershop interior"
          fill
          className="object-cover"
          priority
        />
        
        {/* Fallback background */}
        <div className="absolute inset-0 hero-fallback -z-10" />
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 cyber-grid opacity-20"></div>
        
        {/* Floating Elements - Reduced for mobile performance */}
        <div className="hidden md:block absolute top-32 left-20 w-4 h-4 bg-amber-600 rounded-full animate-pulse opacity-70"></div>
        <div className="hidden md:block absolute top-40 right-32 w-3 h-3 bg-yellow-700 rounded-full animate-pulse opacity-60"></div>
        <div className="hidden md:block absolute bottom-32 left-16 w-2 h-2 bg-orange-600 rounded-full animate-pulse opacity-80"></div>
        <div className="hidden md:block absolute bottom-40 right-20 w-5 h-5 bg-amber-700 rounded-full animate-pulse opacity-50"></div>
        
        {/* Hero Content - Properly centered */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          {/* Floating Scissors Icon */}
          <div className="mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-amber-600/20 to-yellow-700/20 backdrop-blur-sm border border-amber-500/30">
              <Scissors className="h-10 w-10 sm:h-12 sm:w-12 text-amber-500" />
            </div>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold mb-6 sm:mb-8 text-shadow">
            <span className="block">Welcome to</span>
            <span className="block text-amber-500 mt-2">
              E & E Barbershop
            </span>
          </h1>
          
          <p className="text-lg sm:text-xl md:text-2xl mb-8 sm:mb-10 max-w-4xl mx-auto text-gray-200">
            Experience the future of grooming with our <span className="text-amber-400 font-semibold">premium barbering services</span>. 
            Where traditional craftsmanship meets cutting-edge technology.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center">
            <Link href="/book">
              <Button size="lg" className="w-full sm:w-auto text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 bg-gradient-to-r from-amber-600 to-yellow-700 hover:from-amber-700 hover:to-yellow-800 text-white font-medium border-0">
                <Calendar className="mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                Book Now
                <ArrowRight className="ml-3 h-5 w-5 sm:h-6 sm:w-6" />
              </Button>
            </Link>
            <Link href="/about-us">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-base sm:text-lg px-8 sm:px-10 py-4 sm:py-5 bg-white/10 backdrop-blur-sm border-amber-400/30 text-white hover:bg-amber-400/10">
                <Play className="mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                Discover Our Story
              </Button>
            </Link>
          </div>
          
          {/* Enhanced Stats Counter - Mobile optimized */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8 mt-12 sm:mt-20">
            <div className="text-center p-4 rounded-lg bg-white/5 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-amber-500">8+</div>
              <div className="text-xs sm:text-sm text-gray-300 font-medium">Years Experience</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/5 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-yellow-600">5000+</div>
              <div className="text-xs sm:text-sm text-gray-300 font-medium">Happy Customers</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/5 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-orange-600">4</div>
              <div className="text-xs sm:text-sm text-gray-300 font-medium">Expert Barbers</div>
            </div>
          </div>
        </div>
        
        {/* Enhanced Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-amber-500/50 rounded-full flex justify-center bg-white/5 backdrop-blur-sm">
            <div className="w-1 h-3 bg-amber-500 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern-grid opacity-10"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-6">
              <Sparkles className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6">
              Why Choose <span className="text-amber-500">E & E Barbershop</span>?
            </h2>
            <p className="text-lg sm:text-xl text-gray-300">
              Experience the future of barbering with our innovative approach
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <Card className="group border-0 shadow-2xl bg-gray-800/50 backdrop-blur-sm border-gray-700">
              <CardHeader className="text-center pb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mx-auto mb-6">
                  <Users className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                </div>
                <CardTitle className="text-xl sm:text-2xl text-white">Expert Barbers</CardTitle>
                <CardDescription className="text-gray-300 text-base sm:text-lg">
                  Our master barbers combine decades of experience with cutting-edge techniques to deliver precision cuts that define your style
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="group border-0 shadow-2xl bg-gray-800/50 backdrop-blur-sm border-gray-700">
              <CardHeader className="text-center pb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-orange-600 to-red-700 mx-auto mb-6">
                  <Zap className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                </div>
                <CardTitle className="text-xl sm:text-2xl text-white">Instant Booking</CardTitle>
                <CardDescription className="text-gray-300 text-base sm:text-lg">
                  Book appointments 24/7 with our smart booking system. Get instant confirmation and automated reminders
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="group border-0 shadow-2xl bg-gray-800/50 backdrop-blur-sm border-gray-700">
              <CardHeader className="text-center pb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-yellow-600 to-amber-700 mx-auto mb-6">
                  <Shield className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                </div>
                <CardTitle className="text-xl sm:text-2xl text-white">Premium Quality</CardTitle>
                <CardDescription className="text-gray-300 text-base sm:text-lg">
                  We use only the finest professional-grade tools and premium products to ensure exceptional results every time
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Showcase */}
      <section className="py-12 sm:py-16 lg:py-20 bg-black relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900/50 to-black"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-orange-600 to-red-700 mb-6">
              <Flame className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6">
              Our <span className="text-amber-500">Premium Services</span>
            </h2>
            <p className="text-lg sm:text-xl text-gray-300">
              Professional grooming services designed for the modern gentleman
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {services.map((service, index) => (
              <Card key={index} className="border-0 shadow-2xl bg-gray-800/50 backdrop-blur-sm border-gray-700">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-lg sm:text-xl text-white">
                      {service.name}
                    </CardTitle>
                    <span className="text-2xl sm:text-3xl font-bold text-amber-500">
                      ${service.price}
                    </span>
                  </div>
                  <CardDescription className="text-gray-300 text-sm sm:text-base mb-4">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-400">
                      <Clock className="h-4 w-4 mr-2" />
                      {service.duration} minutes
                    </div>
                    <div className="flex items-center text-amber-500 font-medium">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Available
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 bg-pattern-grid opacity-10"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-6">
              <Star className="h-7 w-7 sm:h-8 sm:w-8 text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 sm:mb-6">
              What Our <span className="text-amber-500">Customers Say</span>
            </h2>
            <p className="text-lg sm:text-xl text-gray-300">
              Real experiences from our satisfied clients
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="border-0 shadow-2xl bg-gray-800/50 backdrop-blur-sm border-gray-700">
                <CardHeader>
                  <div className="flex items-center space-x-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 sm:h-5 sm:w-5 text-amber-500 fill-current" />
                    ))}
                  </div>
                  <CardDescription className="text-gray-300 italic mb-6 text-base sm:text-lg">
                    "{testimonial.comment}"
                  </CardDescription>
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 flex items-center justify-center text-white font-bold text-lg sm:text-xl">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-white text-base sm:text-lg">{testimonial.name}</div>
                      <div className="text-xs sm:text-sm text-amber-400 font-medium">{testimonial.service}</div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-black text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-600/10 to-yellow-700/10"></div>
        
        <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
            Ready for Your <span className="text-amber-500">Perfect Look</span>?
          </h2>
          <p className="text-lg sm:text-xl text-gray-300 mb-8 sm:mb-10">
            Book your appointment today and experience the difference of premium barbering
          </p>
          <Link href="/book">
            <Button size="lg" className="text-base sm:text-lg px-8 sm:px-12 py-4 sm:py-6 bg-gradient-to-r from-amber-600 to-yellow-700 hover:from-amber-700 hover:to-yellow-800 text-white font-medium border-0">
              <Calendar className="mr-3 h-5 w-5 sm:h-6 sm:w-6" />
              Book Your Appointment
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

// Mock data for services and testimonials
const services = [
  {
    name: 'Classic Haircut',
    description: 'Professional scissor cut with precision styling',
    price: 25,
    duration: 30
  },
  {
    name: 'Beard Trim',
    description: 'Expert beard shaping and maintenance',
    price: 15,
    duration: 20
  },
  {
    name: 'Hot Towel Shave',
    description: 'Traditional straight razor shave with hot towel',
    price: 30,
    duration: 45
  },
  {
    name: 'Hair Wash & Style',
    description: 'Deep cleanse with professional styling',
    price: 20,
    duration: 25
  },
  {
    name: 'Full Service',
    description: 'Haircut, beard trim, and hot towel shave',
    price: 55,
    duration: 75
  },
  {
    name: 'Kids Haircut',
    description: 'Gentle haircut for children under 12',
    price: 18,
    duration: 20
  }
]

const testimonials = [
  {
    name: 'Michael Rodriguez',
    service: 'Classic Haircut',
    comment: 'Best haircut I\'ve ever had! The attention to detail is incredible and the atmosphere is perfect.'
  },
  {
    name: 'James Wilson',
    service: 'Full Service',
    comment: 'Amazing experience from start to finish. The hot towel shave was absolutely relaxing.'
  },
  {
    name: 'David Chen',
    service: 'Beard Trim',
    comment: 'The barbers really know their craft. My beard has never looked better!'
  }
] 