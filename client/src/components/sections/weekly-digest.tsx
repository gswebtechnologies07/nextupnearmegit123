import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Mail, MapPin, Sparkles, Clock } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const CITIES = [
  "Atlanta, GA", "Austin, TX", "Boston, MA", "Chicago, IL", "Dallas, TX",
  "Denver, CO", "Houston, TX", "Los Angeles, CA", "Miami, FL", "New York, NY",
  "Philadelphia, PA", "Phoenix, AZ", "Portland, OR", "San Diego, CA", 
  "San Francisco, CA", "Seattle, WA", "Washington, DC"
];

const SAMPLE_DIGEST_ITEMS = [
  {
    type: "new-business",
    title: "3 New Restaurants Opening This Week",
    preview: "Including a Vietnamese pho spot and artisanal pizza place..."
  },
  {
    type: "events",
    title: "Grand Opening Celebrations",
    preview: "Don't miss opening day specials and ribbon cuttings..."
  },
  {
    type: "spotlight",
    title: "Entrepreneur Spotlight: Local Baker",
    preview: "Meet Sarah who's bringing French pastries to downtown..."
  }
];

export default function WeeklyDigest() {
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const { toast } = useToast();

  const subscribeToDigest = useMutation({
    mutationFn: async (data: { email: string; city: string }) => {
      const response = await apiRequest("POST", "/api/weekly-digest", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Successfully subscribed!",
        description: "You'll receive your first digest this Friday.",
      });
      setEmail("");
      setCity("");
    },
    onError: (error: any) => {
      if (error.message.includes('409')) {
        toast({
          title: "Already subscribed",
          description: "You're already receiving weekly updates for this city.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Subscription failed",
          description: "Please try again later.",
          variant: "destructive"
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && city) {
      subscribeToDigest.mutate({ email, city });
    }
  };

  return (
    <section className="py-16 bg-white text-num-black" data-testid="weekly-digest-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Content */}
          <div>
            <div className="flex items-center mb-4">
              <Mail className="mr-3" size={32} />
              <Badge className="bg-num-teal text-white hover:bg-num-teal/90" data-testid="weekly-badge">
                <Clock size={14} className="mr-1" />
                Every Friday
              </Badge>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="digest-title">
              Never Miss What's Next
            </h2>
            <p className="text-xl text-num-medium-gray mb-6" data-testid="digest-subtitle">
              Get our weekly digest delivered to your inbox every Friday, featuring the latest businesses and events in your city.
            </p>

            {/* What's Included */}
            <div className="space-y-4 mb-8">
              <h3 className="text-lg font-semibold mb-3 text-num-black">What's included:</h3>
              {SAMPLE_DIGEST_ITEMS.map((item, index) => (
                <div 
                  key={index}
                  className="flex items-start space-x-3"
                  data-testid={`digest-item-${item.type}`}
                >
                  <Sparkles className="text-num-teal mt-1 flex-shrink-0" size={16} />
                  <div>
                    <div className="font-semibold text-num-black">{item.title}</div>
                    <div className="text-num-medium-gray text-sm">{item.preview}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center text-num-medium-gray text-sm">
              <span>📊 Join 43,291+ locals who never miss new openings</span>
            </div>
          </div>

          {/* Right Side - Signup Form */}
          <div className="bg-num-light-gray rounded-2xl p-8 text-num-medium-gray border border-gray-200">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-num-black mb-2" data-testid="signup-title">
                Get Your Weekly Digest
              </h3>
              <p className="text-num-medium-gray">Free. No spam. Unsubscribe anytime.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="digest-email" className="block text-sm font-medium text-num-black mb-2">
                  Email Address
                </label>
                <Input
                  id="digest-email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full"
                  data-testid="input-digest-email"
                />
              </div>

              <div>
                <label htmlFor="digest-city" className="block text-sm font-medium text-num-black mb-2">
                  Your City
                </label>
                <Select value={city} onValueChange={setCity} required>
                  <SelectTrigger data-testid="select-digest-city">
                    <SelectValue placeholder="Select your city" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES.map((cityOption) => (
                      <SelectItem key={cityOption} value={cityOption}>
                        {cityOption}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full bg-num-teal hover:bg-num-teal/90 text-white py-3 text-lg font-semibold"
                disabled={subscribeToDigest.isPending || !email || !city}
                data-testid="button-subscribe-digest"
              >
                {subscribeToDigest.isPending ? "Subscribing..." : "Get Weekly Updates"}
              </Button>
            </form>

            <div className="text-center text-xs text-num-medium-gray mt-4">
              By subscribing, you agree to our{" "}
              <a href="/privacy" className="text-num-teal hover:underline">Privacy Policy</a>
              {" "}and{" "}
              <a href="/terms" className="text-num-teal hover:underline">Terms of Service</a>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-8 mt-16 text-center">
          <div data-testid="stat-subscribers">
            <div className="text-3xl font-bold text-num-teal">43,291+</div>
            <div className="text-num-medium-gray">Active Subscribers</div>
          </div>
          <div data-testid="stat-businesses">
            <div className="text-3xl font-bold text-num-teal">2,847</div>
            <div className="text-num-medium-gray">Businesses Featured</div>
          </div>
          <div data-testid="stat-cities">
            <div className="text-3xl font-bold text-num-teal">156</div>
            <div className="text-num-medium-gray">Cities Covered</div>
          </div>
        </div>
      </div>
    </section>
  );
}