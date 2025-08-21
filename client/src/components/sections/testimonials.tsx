import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Users, Building, Quote } from "lucide-react";

interface Testimonial {
  id: string;
  name: string;
  businessName: string | null;
  city: string | null;
  story: string;
  rating: number;
  userType: "customer" | "business";
}

export default function TestimonialsSection() {
  const { data: testimonials = [], isLoading } = useQuery<Testimonial[]>({
    queryKey: ['/api/testimonials'],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-4">
              Success Stories
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Real experiences from our community
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, i) => (
              <Card key={i} className="border-2 border-gray-100">
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-10 h-10 bg-gray-200 animate-pulse rounded-full"></div>
                      <div>
                        <div className="h-4 bg-gray-200 animate-pulse rounded w-20"></div>
                        <div className="h-3 bg-gray-200 animate-pulse rounded w-16 mt-1"></div>
                      </div>
                    </div>
                  </div>
                  <div className="h-4 bg-gray-200 animate-pulse rounded w-24"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-gray-200 animate-pulse rounded"></div>
                    <div className="h-3 bg-gray-200 animate-pulse rounded"></div>
                    <div className="h-3 bg-gray-200 animate-pulse rounded w-3/4"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null;
  }

  // Split testimonials by type
  const customerStories = testimonials.filter(t => t.userType === "customer").slice(0, 3);
  const businessStories = testimonials.filter(t => t.userType === "business").slice(0, 3);

  return (
    <section className="py-16" data-testid="testimonials-section">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-black mb-4" data-testid="testimonials-title">
            Success Stories
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Real experiences from customers and businesses who found success with NextUpNearMe
          </p>
        </div>

        <div className="space-y-12">
          {/* Customer Stories */}
          {customerStories.length > 0 && (
            <div>
              <div className="flex items-center justify-center mb-8">
                <div className="flex items-center space-x-2">
                  <Users className="text-blue-600" size={24} />
                  <h3 className="text-2xl font-bold text-black">Customer Discoveries</h3>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customerStories.map((testimonial, index) => (
                  <Card 
                    key={testimonial.id} 
                    className="border-2 border-blue-100 hover:border-blue-300 transition-colors relative"
                    data-testid={`customer-testimonial-${index}`}
                  >
                    <Quote 
                      className="absolute top-4 right-4 text-blue-200" 
                      size={20} 
                    />
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users className="text-blue-600" size={20} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-black">{testimonial.name}</h4>
                            {testimonial.city && (
                              <p className="text-sm text-gray-500">{testimonial.city}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex">
                          {Array.from({ length: testimonial.rating }, (_, i) => (
                            <Star key={i} size={16} className="text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>
                      {testimonial.businessName && (
                        <Badge variant="outline" className="text-xs w-fit bg-blue-50 text-blue-700 border-blue-200">
                          Found: {testimonial.businessName}
                        </Badge>
                      )}
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        "{testimonial.story.length > 150 ? testimonial.story.substring(0, 150) + '...' : testimonial.story}"
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Business Stories */}
          {businessStories.length > 0 && (
            <div>
              <div className="flex items-center justify-center mb-8">
                <div className="flex items-center space-x-2">
                  <Building className="text-green-600" size={24} />
                  <h3 className="text-2xl font-bold text-black">Business Success</h3>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {businessStories.map((testimonial, index) => (
                  <Card 
                    key={testimonial.id} 
                    className="border-2 border-green-100 hover:border-green-300 transition-colors relative"
                    data-testid={`business-testimonial-${index}`}
                  >
                    <Quote 
                      className="absolute top-4 right-4 text-green-200" 
                      size={20} 
                    />
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <Building className="text-green-600" size={20} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-black">{testimonial.name}</h4>
                            {testimonial.city && (
                              <p className="text-sm text-gray-500">{testimonial.city}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex">
                          {Array.from({ length: testimonial.rating }, (_, i) => (
                            <Star key={i} size={16} className="text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>
                      {testimonial.businessName && (
                        <Badge variant="outline" className="text-xs w-fit bg-green-50 text-green-700 border-green-200">
                          Business: {testimonial.businessName}
                        </Badge>
                      )}
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        "{testimonial.story.length > 150 ? testimonial.story.substring(0, 150) + '...' : testimonial.story}"
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-12 space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href="/testimonials"
              className="inline-flex items-center px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors font-medium"
              data-testid="button-view-all"
            >
              View All Stories
            </a>
            <a 
              href="/share-story"
              className="inline-flex items-center px-6 py-3 bg-num-teal hover:bg-num-teal/90 text-white rounded-lg transition-colors font-medium"
              data-testid="button-share-story"
            >
              Share Your Story
            </a>
          </div>
          <p className="text-gray-600 text-sm">
            Read more success stories or share your own experience
          </p>
        </div>
      </div>
    </section>
  );
}