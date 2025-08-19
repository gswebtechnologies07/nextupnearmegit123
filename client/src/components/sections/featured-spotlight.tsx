import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Star, Quote, Bell, Heart } from "lucide-react";
import { useLocation, Link } from "wouter";

const FEATURED_STORIES = [
  {
    id: 1,
    businessName: "Bloom & Brew",
    ownerName: "Sarah Chen",
    ownerTitle: "Founder & Head Florist",
    category: "Flower Store & Café",
    location: "Nashville, TN",
    opening: "March 2025",
    image: "🌸",
    story: "After years of working in corporate finance, I decided to follow my passion for flowers and coffee. Bloom & Brew will be a place where people can enjoy artisanal coffee surrounded by beautiful fresh flowers, and even take some home.",
    highlight: "Combining two of life's simple pleasures into one beautiful space",
    tags: ["Flowers", "Coffee", "Local Art"],
    isFeatured: true
  },
  {
    id: 2,
    businessName: "Makers Workshop",
    ownerName: "Mike Rodriguez",
    ownerTitle: "Master Craftsman",
    category: "Woodworking Studio",
    location: "Portland, OR",
    opening: "February 2025",
    image: "🔨",
    story: "I've been woodworking for 20 years, and now I want to share that knowledge. Makers Workshop will offer classes, custom furniture, and a space for local artisans to create and sell their work.",
    highlight: "Bringing traditional craftsmanship to the modern community",
    tags: ["Woodworking", "Classes", "Custom Furniture"],
    isFeatured: false
  },
  {
    id: 3,
    businessName: "Noodle House Ramen",
    ownerName: "Kenji Tanaka",
    ownerTitle: "Executive Chef",
    category: "Japanese Restaurant",
    location: "Los Angeles, CA",
    opening: "April 2025",
    image: "🍜",
    story: "Growing up in Tokyo, I learned ramen-making from my grandmother. Now I'm bringing authentic, traditional recipes to LA with a modern twist, using local ingredients and sustainable practices.",
    highlight: "Three generations of family recipes meeting California ingredients",
    tags: ["Authentic Ramen", "Sustainable", "Family Recipes"],
    isFeatured: true
  }
];

export default function FeaturedSpotlight() {
  const [, setLocation] = useLocation();

  const handleFollowJourney = (businessName: string) => {
    // Navigate to business profile page
    const businessSlug = businessName.toLowerCase().replace(/\s+/g, '-');
    setLocation(`/business/${businessSlug}`);
  };

  const handleLearnMore = (businessName: string) => {
    // Navigate to business profile page with more details
    const businessSlug = businessName.toLowerCase().replace(/\s+/g, '-');
    setLocation(`/business/${businessSlug}?tab=about`);
  };

  return (
    <section className="py-16" data-testid="featured-spotlight-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-num-black mb-4" data-testid="spotlight-title">
            Spotlight: Local Stories from Entrepreneurs and Organizers
          </h2>
          <p className="text-xl text-num-medium-gray max-w-3xl mx-auto" data-testid="spotlight-subtitle">
            Meet the passionate entrepreneurs bringing new experiences to their communities
          </p>
        </div>

        <div className="space-y-12">
          {FEATURED_STORIES.map((story, index) => {
            const businessSlug = story.businessName.toLowerCase().replace(/\s+/g, '-');
            return (
              <Link key={story.id} href={`/business/${businessSlug}`}>
                <div 
                  className={`grid lg:grid-cols-2 gap-8 items-center hover:scale-[1.02] transition-all duration-200 cursor-pointer ${index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''}`}
                  data-testid={`spotlight-story-${story.id}`}
                >
              {/* Image/Visual Side */}
              <div className={`${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
                  <div className="text-8xl mb-4">{story.image}</div>
                  <h3 className="text-2xl font-bold text-dark-navy mb-2" data-testid="business-name">
                    {story.businessName}
                  </h3>
                  <div className="flex items-center justify-center text-slate-custom mb-2">
                    <MapPin size={16} className="mr-1" />
                    <span>{story.location}</span>
                  </div>
                  <div className="flex items-center justify-center text-slate-custom mb-4">
                    <Calendar size={16} className="mr-1" />
                    <span>Opening {story.opening}</span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    {story.tags.map((tag, tagIndex) => (
                      <Badge 
                        key={tagIndex}
                        variant="outline" 
                        className="text-xs"
                        data-testid={`tag-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Story Content */}
              <div className={`${index % 2 === 1 ? 'lg:col-start-1 lg:row-start-1' : ''}`}>
                <div className="space-y-6">
                  {story.isFeatured && (
                    <Badge className="bg-accent/10 text-accent hover:bg-accent/20" data-testid="featured-badge">
                      <Star size={14} className="mr-1" />
                      Featured Story
                    </Badge>
                  )}
                  
                  <div>
                    <h4 className="text-xl font-bold text-dark-navy mb-2" data-testid="owner-name">
                      {story.ownerName}
                    </h4>
                    <p className="text-slate-custom mb-4">{story.ownerTitle}</p>
                  </div>

                  <div className="bg-white rounded-xl p-6 border-l-4 border-primary">
                    <Quote className="text-primary mb-4" size={24} />
                    <blockquote className="text-slate-custom italic text-lg mb-4" data-testid="owner-story">
                      "{story.story}"
                    </blockquote>
                  </div>

                  <div className="bg-accent/10 rounded-xl p-4">
                    <p className="text-accent font-semibold" data-testid="story-highlight">
                      {story.highlight}
                    </p>
                  </div>

                  {/* Actions and Stats */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="flex items-center text-sm text-gray-500">
                      <Heart size={14} className="mr-1" />
                      <span>{Math.floor(Math.random() * 1500) + 300} following</span>
                    </div>
                    <div className="flex gap-2">
                      {/* Follow button - Only for Tier 2+ (Featured spotlight stories are typically featured businesses) */}
                      {story.isFeatured && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          className="flex items-center text-xs sm:text-sm px-3 py-2"
                          data-testid="button-follow"
                        >
                          <Heart size={14} />
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex items-center text-xs sm:text-sm px-3 py-2"
                        data-testid="button-notify"
                      >
                        <Bell size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16 bg-white rounded-2xl p-8 shadow-sm">
          <h3 className="text-2xl font-bold text-dark-navy mb-4" data-testid="share-story-title">
            Have Your Own Story to Share?
          </h3>
          <p className="text-slate-custom mb-6">
            We love featuring entrepreneurs who are making a difference in their communities
          </p>
          <Button 
            onClick={() => setLocation('/share-story')}
            className="bg-num-teal hover:bg-num-dark-teal text-white px-8 py-3 text-lg font-semibold"
            data-testid="button-share-story"
          >
            Share Your Story
          </Button>
        </div>
      </div>
    </section>
  );
}