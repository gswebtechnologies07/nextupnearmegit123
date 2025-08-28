import { Link } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { PageSEO } from "@/components/seo/PageSEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, 
  MapPin, 
  Calendar, 
  ExternalLink, 
  Star,
  ArrowRight,
  Clock,
  TrendingUp,
  Users,
  Gift
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function NewsletterPreview() {
  // Get newsletter stats for dynamic subscriber count
  const { data: newsletterStats } = useQuery<{subscriber_count: number}>({
    queryKey: ['/api/newsletter-stats'],
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
  
  const sampleBusinesses = [
    {
      name: "Luna Artisan Coffee",
      category: "Coffee Shop",
      address: "432 Main Street",
      city: "Portland, OR",
      openingDate: "February 15, 2025",
      description: "Locally sourced, small-batch coffee roasted in-house with a focus on sustainability and community connection."
    },
    {
      name: "Verde Fitness Studio", 
      category: "Fitness",
      address: "890 Oak Avenue",
      city: "Portland, OR", 
      openingDate: "February 8, 2025",
      description: "State-of-the-art fitness facility offering personal training, group classes, and wellness programs."
    },
    {
      name: "Sakura Ramen Bar",
      category: "Restaurant", 
      address: "156 Pine Street",
      city: "Portland, OR",
      openingDate: "February 22, 2025", 
      description: "Authentic Japanese ramen made with traditional techniques and the finest ingredients imported from Japan."
    }
  ];

  const sampleEvents = [
    {
      name: "Grand Opening Weekend - Luna Coffee",
      category: "Grand Opening",
      address: "432 Main Street",
      city: "Portland, OR",
      date: "February 15-16, 2025",
      description: "Free coffee tastings, live music, and 20% off all drinks during opening weekend."
    },
    {
      name: "Sakura Ramen Soft Opening",
      category: "Soft Opening", 
      address: "156 Pine Street",
      city: "Portland, OR",
      date: "February 20, 2025",
      description: "Limited menu preview for the first 100 customers. Special pricing and feedback session."
    }
  ];

  const justOpened = [
    {
      name: "The Book Nook Cafe",
      category: "Bookstore & Cafe",
      address: "678 Elm Street", 
      city: "Portland, OR",
      openedDate: "January 8, 2025",
      description: "Cozy bookstore and cafe combination featuring local authors and artisan pastries."
    },
    {
      name: "Bloom Flower Market",
      category: "Florist",
      address: "234 Rose Avenue",
      city: "Portland, OR", 
      openedDate: "January 15, 2025",
      description: "Fresh flowers, plants, and custom arrangements for every occasion."
    }
  ];

  const businessSpotlight = {
    name: "Artisan Bread Co.", 
    owner: "Maria Rodriguez",
    location: "567 Baker Street, Portland, OR",
    description: "Maria brings 15 years of European baking experience to Portland with her traditional sourdough and artisan breads. Using organic, locally-sourced ingredients, she's creating a community gathering space where the aroma of fresh bread welcomes neighbors every morning.",
    story: "After working in bakeries across France and Italy, Maria wanted to bring authentic European baking traditions to her hometown. Her sourdough starter is over 20 years old, passed down from her mentor in Lyon."
  };

  return (
    <div className="min-h-screen bg-white text-num-black">
      <PageSEO 
        title="Newsletter Preview - See What Subscribers Receive"
        description="Preview NextUpNearMe's free monthly newsletter content. See sample business listings, events, and local spotlights that subscribers receive every month."
        keywords="newsletter preview, sample content, monthly updates, business listings, local events"
        canonical="https://www.nextupnearme.com/newsletter/preview"
      />
      
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-teal-50 to-blue-50 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 bg-teal-100 text-teal-800 px-4 py-2 text-sm font-semibold">
            <Mail className="w-4 h-4 mr-2" />
            NEWSLETTER PREVIEW
          </Badge>
          
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            See What's Inside Our 
            <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent"> Free Newsletter</span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            This is exactly what you'll receive in your inbox every month - packed with local business discoveries and insider information.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-teal-600" />
              <span>Delivered Monthly on the 1st</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-600" />
              <span>{newsletterStats?.subscriber_count?.toLocaleString() || '800'}+ Subscribers</span>
            </div>
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-teal-600" />
              <span>100% Free Forever</span>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter Content Preview */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Email Header Mockup */}
          <Card className="shadow-2xl border-0 mb-12">
            <CardHeader className="bg-gradient-to-r from-gray-900 to-gray-700 text-white">
              <div className="text-center">
                <CardTitle className="text-3xl font-bold mb-2">📧 February 2025 Digest</CardTitle>
                <CardDescription className="text-gray-200 text-lg">
                  What's new and upcoming in Portland, OR
                </CardDescription>
              </div>
            </CardHeader>
            
            <CardContent className="p-8">
              <div className="space-y-12">
                
                {/* Welcome Message */}
                <div>
                  <p className="text-gray-700 text-lg leading-relaxed">
                    Hi Sarah,
                  </p>
                  <p className="text-gray-700 mt-4 leading-relaxed">
                    Here's your monthly roundup of exciting new businesses and events coming to Portland. 
                    Discover what's opening soon and never miss the next big thing in your neighborhood!
                  </p>
                </div>

                {/* New Business Listings */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-teal-500 flex items-center gap-2">
                    🏪 New Business Listings This Month
                  </h2>
                  
                  <div className="space-y-6">
                    {sampleBusinesses.map((business, index) => (
                      <div key={index} className="bg-gray-50 border-l-4 border-teal-500 p-6 rounded-r-lg">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{business.name}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {business.address}, {business.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {business.category} • {business.openingDate}
                          </span>
                        </div>
                        <p className="text-gray-700 leading-relaxed">{business.description}</p>
                        <Link href="/">
                          <Button variant="link" className="p-0 h-auto text-teal-600 hover:text-teal-700 mt-2">
                            View Details →
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Events Section */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-purple-500 flex items-center gap-2">
                    🎉 New Events/Promotions This Month
                  </h2>
                  
                  <div className="space-y-6">
                    {sampleEvents.map((event, index) => (
                      <div key={index} className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-lg">
                        <h3 className="text-xl font-semibold mb-2">🎉 {event.name}</h3>
                        <div className="flex flex-wrap gap-4 text-sm opacity-90 mb-3">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {event.address}, {event.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {event.date} • {event.category}
                          </span>
                        </div>
                        <p className="opacity-90 leading-relaxed">{event.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Just Opened Section */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-green-500 flex items-center gap-2">
                    🎊 Just Opened in Portland
                  </h2>
                  
                  <div className="space-y-6">
                    {justOpened.map((business, index) => (
                      <div key={index} className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-6 rounded-lg">
                        <h3 className="text-xl font-semibold mb-2">🎊 {business.name}</h3>
                        <div className="flex flex-wrap gap-4 text-sm opacity-90 mb-3">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {business.address}, {business.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {business.category} • Opened: {business.openedDate}
                          </span>
                        </div>
                        <p className="opacity-90 leading-relaxed">{business.description}</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 text-center">
                    <Link href="/">
                      <Button className="bg-green-600 hover:bg-green-700 text-white">
                        View All Just Opened in Portland →
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Business Spotlight */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b-2 border-yellow-500 flex items-center gap-2">
                    ⭐ Business Spotlight for the Month
                  </h2>
                  
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-gray-900 p-8 rounded-lg">
                    <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
                      ✨ {businessSpotlight.name}
                    </h3>
                    
                    <div className="mb-4">
                      <p className="font-semibold mb-2 flex items-center gap-2">
                        <MapPin className="w-5 h-5" />
                        {businessSpotlight.location}
                      </p>
                      <p className="text-sm opacity-80">
                        👤 Owned by {businessSpotlight.owner}
                      </p>
                    </div>

                    <div className="bg-white bg-opacity-90 p-6 rounded-lg mb-4">
                      <p className="text-gray-800 leading-relaxed italic mb-4">
                        "{businessSpotlight.description}"
                      </p>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        {businessSpotlight.story}
                      </p>
                    </div>

                    <p className="text-center text-sm opacity-80">
                      Featured business spotlight for February 2025
                    </p>
                  </div>
                </div>

                {/* CTA Section */}
                <div className="bg-teal-50 border-2 border-teal-500 p-8 rounded-lg text-center">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Discover More in Portland</h3>
                  <p className="text-gray-700 mb-6">
                    Visit our website to see all upcoming businesses and events in your area.
                  </p>
                  <div className="space-y-4">
                    <Link href="/">
                      <Button className="bg-teal-600 hover:bg-teal-700 text-white mr-4">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Explore Portland
                      </Button>
                    </Link>
                    <Link href="/">
                      <Button className="bg-green-600 hover:bg-green-700 text-white">
                        <Clock className="w-4 h-4 mr-2" />
                        Last Month's Openings
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center pt-8 border-t border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">
                    NextUpNearMe - Discover what's next in your neighborhood
                  </p>
                  <p className="text-xs text-gray-500">
                    Unsubscribe | Contact Support
                  </p>
                </div>

              </div>
            </CardContent>
          </Card>

        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-teal-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Get This in Your Inbox?
          </h2>
          <p className="text-xl text-teal-100 mb-8">
            Join 4,200+ subscribers who never miss a new business opening
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/newsletter">
              <Button className="bg-white text-teal-600 hover:bg-gray-100 text-lg px-8 py-4 font-semibold">
                <Mail className="w-5 h-5 mr-2" />
                Get My Free Newsletter
              </Button>
            </Link>
            
            <Link href="/">
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-teal-600 text-lg px-8 py-4 font-semibold"
              >
                <ArrowRight className="w-5 h-5 mr-2" />
                Explore Now
              </Button>
            </Link>
          </div>
          
          <p className="text-sm text-teal-200 mt-6">
            Free forever • No spam • Unsubscribe anytime
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}