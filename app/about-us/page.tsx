import Image from 'next/image'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Scissors, Heart, Award, Users, Calendar, MapPin, Clock, Star, Trophy, Zap, Target, Shield, Sparkles, Flame, Crown } from 'lucide-react'

interface TeamMember {
  name: string
  role: string
  bio: string
  specialties: string[]
  image: string
}

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-black overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center image-overlay particle-background">
        <Image
          src="https://images.unsplash.com/photo-1621605815971-fbc98d665033?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2069&q=80"
          alt="Modern barbershop interior"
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
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <div className="animate-float mb-8">
            <div className="inline-flex items-center justify-center w-28 h-28 rounded-full glass-morphism animate-neon-glow">
              <Heart className="h-14 w-14 text-amber-500" />
            </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold mb-8 text-shadow">
            <span className="animate-fade-in-scale block">About</span>
            <span className="animate-fade-in-scale stagger-2 block holographic-text">
              E & E Barbershop
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-200 max-w-5xl mx-auto animate-fade-in-up stagger-3">
            More than just a barbershop - we're a <span className="holographic-text font-semibold">cornerstone of the community</span>, 
            dedicated to preserving the art of traditional barbering while embracing the future of grooming.
          </p>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        <div className="absolute inset-0 bg-pattern-grid opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="animate-fade-in-left">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 mb-8 animate-rotate-in">
                <Scissors className="h-10 w-10 text-white" />
              </div>
              
              <h2 className="text-5xl font-bold text-white mb-10 animate-fade-in-scale">
                Our <span className="holographic-text">Story</span>
              </h2>
              
              <div className="space-y-8 text-gray-300 text-lg leading-relaxed">
                <p className="animate-fade-in-scale stagger-1 glass-morphism p-6 rounded-2xl">
                  E & E Barbershop was founded in 2015 by brothers Eddie and Ethan Rodriguez, 
                  two passionate barbers who shared a vision of creating a space where traditional 
                  craftsmanship meets modern innovation.
                </p>
                <p className="animate-fade-in-scale stagger-2 glass-morphism p-6 rounded-2xl">
                  Starting with just two chairs and a dream, we've grown into a beloved local 
                  institution that serves hundreds of satisfied customers each month. Our journey 
                  began when Eddie, a third-generation barber, decided to honor his grandfather's 
                  legacy by opening his own shop.
                </p>
                <p className="animate-fade-in-scale stagger-3 glass-morphism p-6 rounded-2xl">
                  Today, E & E Barbershop stands as a testament to quality, dedication, and the 
                  timeless art of barbering. We've embraced technology to enhance the customer 
                  experience while never losing sight of our roots.
                </p>
              </div>
            </div>
            
            <div className="animate-fade-in-right">
              <div className="relative">
                {/* Image */}
                <div className="w-full h-96 rounded-2xl shadow-2xl magnetic-hover overflow-hidden relative energy-field">
                  <Image
                    src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1974&q=80"
                    alt="Barbershop story"
                    fill
                    className="object-cover"
                  />
                </div>
                
                {/* Enhanced Stats Overlay */}
                <div className="absolute -bottom-10 -right-10 glass-morphism rounded-2xl p-8 shadow-2xl animate-rotate-in neon-border">
                  <div className="grid grid-cols-2 gap-6 text-center">
                    <div>
                      <div className="text-3xl font-bold text-amber-500 animate-digital-glitch">8+</div>
                      <div className="text-sm text-gray-300">Years in Business</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-yellow-600 animate-digital-glitch">5000+</div>
                      <div className="text-sm text-gray-300">Happy Customers</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-orange-600 animate-digital-glitch">4</div>
                      <div className="text-sm text-gray-300">Expert Barbers</div>
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-amber-700 animate-digital-glitch">100%</div>
                      <div className="text-sm text-gray-300">Satisfaction Rate</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Values */}
      <section className="py-20 bg-black relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-orange-600 to-red-700 mb-8 animate-rotate-in">
              <Target className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-5xl font-bold text-white mb-6 animate-fade-in-scale">
              Our <span className="holographic-text">Mission & Values</span>
            </h2>
            <p className="text-xl text-gray-300 animate-fade-in-up stagger-1">
              The principles that guide everything we do in our futuristic approach to barbering
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <Card className="magnetic-hover group border-0 shadow-2xl energy-field animate-fade-in-scale stagger-1 scan-line">
              <CardHeader className="text-center pb-8">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-600 to-yellow-700 group-hover:from-amber-500 group-hover:to-yellow-600 transition-all duration-500 mx-auto mb-8 animate-neon-glow">
                  <Scissors className="h-12 w-12 text-white group-hover:rotate-12 transition-transform duration-300" />
                </div>
                <CardTitle className="text-3xl text-white group-hover:text-amber-400 transition-colors">
                  Craftsmanship
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 text-center text-lg">
                  We believe in the art of traditional barbering, combining time-honored 
                  techniques with modern innovation to deliver exceptional results that exceed expectations.
                </p>
              </CardContent>
            </Card>

            <Card className="magnetic-hover group border-0 shadow-2xl energy-field animate-fade-in-scale stagger-2 scan-line">
              <CardHeader className="text-center pb-8">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-orange-600 to-red-700 group-hover:from-orange-500 group-hover:to-red-600 transition-all duration-500 mx-auto mb-8 animate-neon-glow">
                  <Heart className="h-12 w-12 text-white group-hover:scale-110 transition-transform duration-300" />
                </div>
                <CardTitle className="text-3xl text-white group-hover:text-orange-400 transition-colors">
                  Community
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 text-center text-lg">
                  More than a business, we're a gathering place where neighbors become 
                  friends and every customer is treated like family with genuine care and respect.
                </p>
              </CardContent>
            </Card>

            <Card className="magnetic-hover group border-0 shadow-2xl energy-field animate-fade-in-scale stagger-3 scan-line">
              <CardHeader className="text-center pb-8">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-yellow-600 to-amber-700 group-hover:from-yellow-500 group-hover:to-amber-600 transition-all duration-500 mx-auto mb-8 animate-neon-glow">
                  <Crown className="h-12 w-12 text-white group-hover:rotate-12 transition-transform duration-300" />
                </div>
                <CardTitle className="text-3xl text-white group-hover:text-yellow-400 transition-colors">
                  Excellence
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 text-center text-lg">
                  We're committed to continuous innovation, staying current with trends 
                  while maintaining the highest standards of service and customer satisfaction.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Our Team */}
      <section className="py-20 bg-gradient-to-br from-gray-900 to-black relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        <div className="absolute inset-0 cyber-grid opacity-30"></div>
        
        {/* Floating Neon Elements */}
        <div className="absolute top-16 left-16 w-4 h-4 bg-purple-500 rounded-full animate-particle-float opacity-70" />
        <div className="absolute top-32 right-24 w-3 h-3 bg-pink-500 rounded-full animate-particle-float opacity-60" style={{animationDelay: '1s'}} />
        <div className="absolute bottom-24 left-12 w-2 h-2 bg-cyan-500 rounded-full animate-particle-float opacity-80" style={{animationDelay: '2s'}} />
        <div className="absolute bottom-32 right-16 w-5 h-5 bg-blue-500 rounded-full animate-particle-float opacity-50" style={{animationDelay: '3s'}} />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 mb-8 animate-rotate-in animate-neon-glow">
              <Users className="h-10 w-10 text-white" />
            </div>
            <h2 className="text-5xl font-bold text-white mb-6 animate-fade-in-scale">
              Meet Our <span className="holographic-text">Expert Team</span>
            </h2>
            <p className="text-xl text-gray-300 animate-fade-in-up stagger-1">
              The skilled professionals behind your perfect look
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <Card key={index} className={`text-center magnetic-hover group border-0 shadow-2xl glass-morphism energy-field animate-fade-in-scale stagger-${index + 1} neon-border`}>
                <CardHeader className="pb-8">
                  <div className="relative mx-auto mb-8">
                    <div className="w-28 h-28 rounded-full mx-auto shadow-2xl group-hover:shadow-cyan-400/50 transition-shadow duration-300 overflow-hidden relative energy-field neon-border">
                      <Image
                        src={member.image}
                        alt={member.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-3 -right-3 w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg animate-neon-glow">
                      <Star className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  
                  <CardTitle className="text-xl text-white group-hover:text-cyan-400 transition-colors mb-2">
                    {member.name}
                  </CardTitle>
                  <p className="text-transparent bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text font-bold text-lg holographic-text">{member.role}</p>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  <p className="text-gray-300 text-sm leading-relaxed">{member.bio}</p>
                  
                  <div className="pt-4 border-t border-gray-700">
                    <div className="text-xs text-gray-400 font-medium mb-3">Specialties:</div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {member.specialties.map((specialty, idx) => (
                        <span 
                          key={idx} 
                          className="px-3 py-1 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 text-cyan-400 text-xs rounded-full font-medium border border-cyan-500/30 animate-pulse"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center space-x-1 pt-4">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current animate-pulse" />
                    ))}
                    <span className="text-sm text-gray-300 ml-2 font-medium">5.0</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Visit Section */}
      <section className="py-20 bg-gradient-to-br from-blue-900 via-purple-900 to-black text-white relative overflow-hidden">
        <div className="absolute inset-0 particle-background"></div>
        <div className="absolute inset-0 cyber-grid opacity-20"></div>
        
        {/* Enhanced Floating Elements */}
        <div className="absolute top-10 left-10 w-6 h-6 bg-cyan-400 rounded-full animate-particle-float opacity-60" />
        <div className="absolute top-20 right-20 w-4 h-4 bg-purple-400 rounded-full animate-particle-float opacity-70" style={{animationDelay: '1s'}} />
        <div className="absolute bottom-20 left-20 w-5 h-5 bg-yellow-400 rounded-full animate-particle-float opacity-80" style={{animationDelay: '2s'}} />
        <div className="absolute bottom-10 right-10 w-3 h-3 bg-pink-400 rounded-full animate-particle-float opacity-50" style={{animationDelay: '3s'}} />
        <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-green-400 rounded-full animate-particle-float opacity-40" style={{animationDelay: '4s'}} />
        <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-orange-400 rounded-full animate-particle-float opacity-50" style={{animationDelay: '5s'}} />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="animate-rotate-in mb-8">
              <MapPin className="h-20 w-20 mx-auto text-cyan-400 animate-neon-glow" />
            </div>
            
            <h2 className="text-5xl md:text-6xl font-bold mb-8 animate-fade-in-scale">
              Visit <span className="holographic-text">Us Today</span>
            </h2>
            <p className="text-xl md:text-2xl mb-10 opacity-90 max-w-4xl mx-auto animate-fade-in-up stagger-1">
              Experience the E & E difference for yourself. We're conveniently located 
              in the heart of the city with state-of-the-art facilities and a futuristic atmosphere.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            <div className="animate-fade-in-scale stagger-1 group glass-morphism energy-field neon-border rounded-2xl p-8 magnetic-hover">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full glass-morphism mb-8 group-hover:scale-110 transition-transform duration-300 animate-neon-glow">
                <MapPin className="h-10 w-10 text-cyan-400" />
              </div>
              <h3 className="text-2xl font-bold mb-6 holographic-text">Our Location</h3>
              <div className="space-y-3 opacity-90 text-lg">
                <p>123 Main Street</p>
                <p>Downtown District</p>
                <p>City, State 12345</p>
                <p className="text-sm mt-6 text-cyan-200 font-medium">Free parking & charging stations</p>
              </div>
            </div>
            
            <div className="animate-fade-in-scale stagger-2 group glass-morphism energy-field neon-border rounded-2xl p-8 magnetic-hover">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full glass-morphism mb-8 group-hover:scale-110 transition-transform duration-300 animate-neon-glow">
                <Clock className="h-10 w-10 text-purple-400" />
              </div>
              <h3 className="text-2xl font-bold mb-6 holographic-text">Business Hours</h3>
              <div className="space-y-3 opacity-90 text-lg">
                <p>Monday - Friday: 9AM - 7PM</p>
                <p>Saturday: 9AM - 6PM</p>
                <p>Sunday: 10AM - 5PM</p>
                <p className="text-sm mt-6 text-purple-200 font-medium">Extended holiday hours</p>
              </div>
            </div>
            
            <div className="animate-fade-in-scale stagger-3 group glass-morphism energy-field neon-border rounded-2xl p-8 magnetic-hover">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full glass-morphism mb-8 group-hover:scale-110 transition-transform duration-300 animate-neon-glow">
                <Zap className="h-10 w-10 text-yellow-400" />
              </div>
              <h3 className="text-2xl font-bold mb-6 holographic-text">Contact Info</h3>
              <div className="space-y-3 opacity-90 text-lg">
                <p>(555) 123-4567</p>
                <p>info@eebarbershop.com</p>
                <p>@eebarbershop</p>
                <p className="text-sm mt-6 text-yellow-200 font-medium">24/7 online support</p>
              </div>
            </div>
          </div>
          
          {/* Enhanced Awards & Recognition */}
          <div className="mt-20 text-center animate-fade-in-scale stagger-4">
            <h3 className="text-3xl font-bold mb-10 holographic-text">Awards & Recognition</h3>
            <div className="flex flex-wrap justify-center items-center gap-12 opacity-90">
              <div className="flex items-center space-x-3 energy-field magnetic-hover p-4 rounded-lg">
                <Trophy className="h-8 w-8 text-yellow-400" />
                <span className="text-lg font-medium">Best Barbershop 2023</span>
              </div>
              <div className="flex items-center space-x-3 energy-field magnetic-hover p-4 rounded-lg">
                <Star className="h-8 w-8 text-cyan-400" />
                <span className="text-lg font-medium">5-Star Customer Rating</span>
              </div>
              <div className="flex items-center space-x-3 energy-field magnetic-hover p-4 rounded-lg">
                <Award className="h-8 w-8 text-purple-400" />
                <span className="text-lg font-medium">Local Business Excellence</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

const teamMembers: TeamMember[] = [
  {
    name: "Eddie Rodriguez",
    role: "Owner & Master Barber",
    bio: "Third-generation barber with 15+ years of experience. Specializes in classic cuts and traditional techniques passed down through generations.",
    specialties: ["Classic Cuts", "Hot Towel Shaves", "Beard Styling"],
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  },
  {
    name: "Ethan Rodriguez", 
    role: "Co-Owner & Senior Barber",
    bio: "Modern styling expert who brings contemporary techniques to traditional barbering with a keen eye for current trends.",
    specialties: ["Modern Cuts", "Fades", "Hair Styling"],
    image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  },
  {
    name: "Marcus Thompson",
    role: "Senior Barber",
    bio: "Detail-oriented professional known for precision cuts and excellent customer service. Creates lasting relationships with clients.",
    specialties: ["Precision Cuts", "Buzz Cuts", "Trimming"],
    image: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  },
  {
    name: "James Wilson",
    role: "Junior Barber",
    bio: "Creative stylist who stays current with the latest trends and techniques. Brings fresh energy and innovative approaches to the team.",
    specialties: ["Trendy Styles", "Youth Cuts", "Consultations"],
    image: "https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
  }
] 