import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scissors, Clock, Users, Star, CheckCircle, Calendar, Award, Sparkles, ArrowRight, Play, Zap, Shield, Target, Flame } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden bg-black">
      {/* Hero Section with Background */}
      <section className="relative min-h-screen flex items-center justify-center image-overlay particle-background">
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
        <div className="absolute inset-0 cyber-grid opacity-30"></div>
        
        {/* Floating Neon Elements */}
        <div className="absolute top-20 left-20 w-4 h-4 bg-amber-600 rounded-full animate-particle-float opacity-70"></div>
        <div className="absolute top-40 right-32 w-3 h-3 bg-yellow-700 rounded-full animate-particle-float opacity-60" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-32 left-16 w-2 h-2 bg-orange-600 rounded-full animate-particle-float opacity-80" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-40 right-20 w-5 h-5 bg-amber-700 rounded-full animate-particle-float opacity-50" style={{animationDelay: '3s'}}></div>
        
        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          {/* Floating Scissors Icon */}
          <div className="mb-8 animate-float">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full glass-morphism animate-neon-glow">
              <Scissors className="h-12 w-12 text-amber-500" />
            </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold mb-8 text-shadow">
            <span className="animate-fade-in-scale block">Welcome to</span>
            <span className="animate-fade-in-scale stagger-2 block holographic-text">
              E & E Barbershop
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-10 max-w-4xl mx-auto text-gray-200 animate-fade-in-up stagger-3">
            Experience the future of grooming with our <span className="holographic-text font-semibold">premium barbering services</span>. 
            Where traditional craftsmanship meets cutting-edge technology in a truly immersive experience.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center animate-fade-in-up stagger-4">
            <Link href="/book">
              <Button size="lg" className="w-full sm:w-auto text-lg px-10 py-5 futuristic-button magnetic-hover group">
                <Calendar className="mr-3 h-6 w-6" />
                Book Now
                <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/about-us">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg px-10 py-5 glass-morphism border-cyan-400/30 text-white hover:bg-cyan-400/10 magnetic-hover">
                <Play className="mr-3 h-6 w-6" />
                Discover Our Story
              </Button>
            </Link>
          </div>
          
          {/* Enhanced Stats Counter */}
          <div className="grid grid-cols-3 gap-8 mt-20 animate-fade-in-up stagger-5">
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl md:text-5xl font-bold text-amber-500 animate-digital-glitch">8+</div>
              <div className="text-sm text-gray-300 font-medium">Years Experience</div>
            </div>
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl md:text-5xl font-bold text-yellow-600 animate-digital-glitch">5000+</div>
              <div className="text-sm text-gray-300 font-medium">Happy Customers</div>
            </div>
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl md:text-5xl font-bold text-orange-600 animate-digital-glitch">4</div>
              <div className="text-sm text-gray-300 font-medium">Expert Barbers</div>
            </div>
          </div>
        </div>
        
        {/* Enhanced Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-8 h-12 border-2 border-amber-500/50 rounded-full flex justify-center glass-morphism">
            <div className="w-2 h-4 bg-amber-500 rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden particle-background">
        <div className="absolute inset-0 bg-pattern-grid opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-6 animate-rotate-in">
              <Sparkles className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-5xl font-bold text-white mb-6 animate-fade-in-scale">
              Why Choose <span className="holographic-text">E & E Barbershop</span>?
            </h2>
            <p className="text-xl text-gray-300 animate-fade-in-up stagger-1">
              Experience the future of barbering with our innovative approach
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="magnetic-hover group animate-fade-in-scale stagger-1 border-0 shadow-2xl glass-morphism scan-line">
              <CardHeader className="text-center pb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 group-hover:from-amber-500 group-hover:to-yellow-600 transition-all duration-500 mx-auto mb-6 animate-neon-glow">
                  <Users className="h-10 w-10 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <CardTitle className="text-2xl text-white group-hover:text-amber-400 transition-colors">Expert Barbers</CardTitle>
                <CardDescription className="text-gray-300 text-lg">
                  Our master barbers combine decades of experience with cutting-edge techniques to deliver precision cuts that define your style
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="magnetic-hover group animate-fade-in-scale stagger-2 border-0 shadow-2xl glass-morphism scan-line">
              <CardHeader className="text-center pb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-600 to-red-700 group-hover:from-orange-500 group-hover:to-red-600 transition-all duration-500 mx-auto mb-6 animate-neon-glow">
                  <Zap className="h-10 w-10 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <CardTitle className="text-2xl text-white group-hover:text-orange-400 transition-colors">Instant Booking</CardTitle>
                <CardDescription className="text-gray-300 text-lg">
                  Book appointments 24/7 with our smart booking system. Get instant confirmation and automated reminders
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="magnetic-hover group animate-fade-in-scale stagger-3 border-0 shadow-2xl glass-morphism scan-line">
              <CardHeader className="text-center pb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-600 to-amber-700 group-hover:from-yellow-500 group-hover:to-amber-600 transition-all duration-500 mx-auto mb-6 animate-neon-glow">
                  <Shield className="h-10 w-10 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <CardTitle className="text-2xl text-white group-hover:text-yellow-400 transition-colors">Premium Quality</CardTitle>
                <CardDescription className="text-gray-300 text-lg">
                  We use only the finest professional-grade tools and premium products to ensure exceptional results every time
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Showcase */}
      <section className="py-20 bg-black relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-orange-600 to-red-700 mb-6 animate-rotate-in">
              <Flame className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-5xl font-bold text-white mb-6 animate-fade-in-scale">
              Our <span className="holographic-text">Premium Services</span>
            </h2>
            <p className="text-xl text-gray-300 animate-fade-in-up stagger-1">
              Professional grooming services designed for the modern gentleman
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className={`magnetic-hover group border-0 shadow-2xl animate-fade-in-scale stagger-${index + 1} energy-field`}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-xl text-white group-hover:text-amber-400 transition-colors">
                      {service.name}
                    </CardTitle>
                    <span className="text-3xl font-bold text-transparent bg-gradient-to-r from-amber-500 to-yellow-600 bg-clip-text group-hover:scale-110 transition-transform">
                      ${service.price}
                    </span>
                  </div>
                  <CardDescription className="text-gray-300 text-base mb-4">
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
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 cyber-grid opacity-30"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-6 animate-rotate-in">
              <Star className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-5xl font-bold text-white mb-6 animate-fade-in-scale">
              What Our <span className="holographic-text">Customers Say</span>
            </h2>
            <p className="text-xl text-gray-300 animate-fade-in-up stagger-1">
              Real experiences from our satisfied clients
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className={`magnetic-hover animate-fade-in-scale stagger-${index + 1} border-0 shadow-2xl glass-morphism`}>
                <CardHeader>
                  <div className="flex items-center space-x-1 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-6 w-6 text-amber-500 fill-current animate-pulse" />
                    ))}
                  </div>
                  <CardDescription className="text-gray-300 italic mb-6 text-lg">
                    "{testimonial.comment}"
                  </CardDescription>
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 flex items-center justify-center text-white font-bold text-xl animate-neon-glow">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-white text-lg">{testimonial.name}</div>
                      <div className="text-sm text-amber-400 font-medium">{testimonial.service}</div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-black text-white relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        <div className="absolute inset-0 cyber-grid opacity-20"></div>
        
        {/* Enhanced Floating Elements */}
        <div className="absolute top-10 left-10 w-6 h-6 bg-amber-600 rounded-full animate-particle-float opacity-60"></div>
        <div className="absolute top-20 right-20 w-4 h-4 bg-yellow-700 rounded-full animate-particle-float opacity-70" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-20 left-20 w-5 h-5 bg-orange-600 rounded-full animate-particle-float opacity-80" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-10 right-10 w-3 h-3 bg-amber-700 rounded-full animate-particle-float opacity-50" style={{animationDelay: '3s'}}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-rotate-in">
            <Award className="h-20 w-20 mx-auto mb-8 text-amber-500 animate-neon-glow" />
          </div>
          
          <h2 className="text-5xl md:text-6xl font-bold mb-8 animate-fade-in-scale">
            Ready for Your <span className="holographic-text">Best Look</span>?
          </h2>
          <p className="text-xl md:text-2xl mb-10 opacity-90 max-w-4xl mx-auto animate-fade-in-up stagger-1">
            Join thousands of satisfied customers and experience the E & E difference. 
            Book your appointment today and step into the future of grooming.
          </p>
          
          <div className="animate-fade-in-up stagger-2">
            <Link href="/book">
              <Button size="lg" className="text-xl px-16 py-6 futuristic-button magnetic-hover group">
                <Scissors className="mr-4 h-7 w-7" />
                Book Now - Transform Your Look!
                <ArrowRight className="ml-4 h-7 w-7 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
          
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 animate-fade-in-up stagger-3">
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl font-bold text-amber-500">100%</div>
              <div className="text-sm opacity-80">Satisfaction</div>
            </div>
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl font-bold text-yellow-600">24/7</div>
              <div className="text-sm opacity-80">Online Booking</div>
            </div>
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl font-bold text-orange-600">4.9★</div>
              <div className="text-sm opacity-80">Customer Rating</div>
            </div>
            <div className="text-center energy-field magnetic-hover">
              <div className="text-4xl font-bold text-amber-700">Fast</div>
              <div className="text-sm opacity-80">Service</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

const services = [
  {
    name: "Classic Haircut",
    description: "Traditional scissor cut with professional styling and consultation",
    price: 25,
    duration: 30
  },
  {
    name: "Buzz Cut",
    description: "Clean, precise clipper cut with attention to detail",
    price: 20,
    duration: 20
  },
  {
    name: "Beard Trim",
    description: "Professional beard shaping and styling with hot towel treatment",
    price: 15,
    duration: 20
  },
  {
    name: "Hot Towel Shave",
    description: "Luxurious straight razor shave experience with premium products",
    price: 35,
    duration: 45
  },
  {
    name: "Hair Wash & Style",
    description: "Deep cleansing shampoo, conditioning, and professional styling",
    price: 18,
    duration: 25
  },
  {
    name: "Full Service",
    description: "Complete package: haircut, beard trim, wash, and styling",
    price: 40,
    duration: 60
  }
]

const testimonials = [
  {
    name: "Marcus Johnson",
    service: "Classic Haircut",
    comment: "Best barbershop in town! The attention to detail is incredible and the atmosphere is so welcoming."
  },
  {
    name: "David Chen",
    service: "Hot Towel Shave",
    comment: "The hot towel shave was absolutely amazing. Felt like royalty! Will definitely be coming back."
  },
  {
    name: "Robert Wilson",
    service: "Full Service",
    comment: "Professional service from start to finish. The online booking made it so convenient to schedule."
  }
] 