import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CitySearch from "@/components/ui/city-search";
import { Badge } from "@/components/ui/badge";
import { Mail, MapPin, Sparkles, Clock } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { checkSpam, getHoneypotProps } from "@/lib/anti-spam";



const SAMPLE_DIGEST_ITEMS = [
  {
    type: "new-business",
    title: "5 New Restaurants Opening This Month",
    preview: "Including a Vietnamese pho spot and artisanal pizza place..."
  },
  {
    type: "events",
    title: "Monthly Grand Opening Events",
    preview: "Don't miss opening day specials and ribbon cuttings..."
  },
  {
    type: "spotlight",
    title: "Monthly Entrepreneur Spotlight",
    preview: "Meet Sarah who's bringing French pastries to downtown..."
  }
];

export default function MonthlyDigest() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [submitTime, setSubmitTime] = useState<number | null>(null);
  const [honeypot, setHoneypot] = useState(""); // Anti-spam honeypot field
  const [formStartTime] = useState(Date.now());
  const { toast } = useToast();

  // Fetch platform stats
  const { data: platformStats } = useQuery({
    queryKey: ['/api/admin/platform-stats'],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    retry: false
  });

  const subscriberCount = ((platformStats as any)?.monthlySubscribers || (platformStats as any)?.weeklyDigestSubscribers || 0).toLocaleString();

  const subscribeToDigest = useMutation({
    mutationFn: async (data: { name: string; email: string; city: string }) => {
      const response = await apiRequest("POST", "/api/monthly-digest", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Successfully subscribed!",
        description: "You'll receive your first newsletter on the 1st of next month.",
      });
      setName("");
      setEmail("");
      setCity("");
    },
    onError: (error: any) => {
      if (error.message.includes('409')) {
        toast({
          title: "Already subscribed",
          description: "You're already receiving monthly updates for this city.",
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
    
    // Anti-spam checks
    const spamCheck = checkSpam({
      honeypot,
      submitTime,
      formStartTime
    });
    
    if (spamCheck.isSpam) {
      if (spamCheck.reason === 'honeypot') {
        // Silent fail for bots
        return;
      } else if (spamCheck.reason === 'rate_limit') {
        toast({
          title: "Please slow down",
          description: "Please wait a moment before submitting again.",
          variant: "destructive"
        });
        return;
      } else if (spamCheck.reason === 'too_fast') {
        toast({
          title: "Please take your time",
          description: "Please fill out the form more carefully.",
          variant: "destructive"
        });
        return;
      }
    }
    
    if (name && email && city) {
      setSubmitTime(Date.now());
      subscribeToDigest.mutate({ name, email, city });
    }
  };

  return (
    <section className="py-16 text-num-black" data-testid="monthly-digest-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Content */}
          <div>
            <div className="flex items-center mb-4">
              <Mail className="mr-3" size={32} />
              <Badge className="bg-num-teal text-white hover:bg-num-teal/90" data-testid="monthly-badge">
                <Clock size={14} className="mr-1" />
                1st of Every Month
              </Badge>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="digest-title">
              Never Miss What's Next
            </h2>
            <p className="text-xl text-num-medium-gray mb-6" data-testid="digest-subtitle">
              Get our monthly newsletter delivered to your inbox on the 1st of every month, featuring the latest businesses and events in your city.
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
              <span>📊 Join {subscriberCount}+ locals who never miss new openings</span>
            </div>
          </div>

          {/* Right Side - Signup Form */}
          <div className="bg-num-light-gray rounded-2xl p-8 text-num-medium-gray border border-gray-200">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-num-black mb-2" data-testid="signup-title">
                Get Your Monthly Newsletter
              </h3>
              <p className="text-num-medium-gray">Free. No spam. Unsubscribe anytime.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Honeypot field - hidden from users but visible to bots */}
              <input
                {...getHoneypotProps({ honeypot, submitTime, formStartTime }, setHoneypot)}
              />
              
              <div>
                <label htmlFor="digest-name" className="block text-sm font-medium text-num-black mb-2">
                  Your Name
                </label>
                <Input
                  id="digest-name"
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full"
                  data-testid="input-digest-name"
                />
              </div>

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
                <CitySearch
                  onCitySelect={(selectedCity) => {
                    setCity(`${selectedCity.name}, ${selectedCity.state}`);
                  }}
                  placeholder="Enter your city"
                  showButton={false}
                  simpleMode={true}
                  className="w-full"
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-num-teal hover:bg-num-teal/90 text-white py-3 text-lg font-semibold"
                disabled={subscribeToDigest.isPending || !name || !email || !city}
                data-testid="button-subscribe-digest"
              >
                {subscribeToDigest.isPending ? (
                  <>
                    <span className="sm:hidden">Subscribing...</span>
                    <span className="hidden sm:inline">Subscribing...</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">Subscribe</span>
                    <span className="hidden sm:inline">Get Monthly Newsletter</span>
                  </>
                )}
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
          <div data-testid="stat-listings">
            <div className="text-3xl font-bold text-num-teal">{((platformStats as any)?.totalListings || 0).toLocaleString()}</div>
            <div className="text-num-medium-gray">Monthly Listings</div>
          </div>
          <div data-testid="stat-businesses">
            <div className="text-3xl font-bold text-num-teal">{((platformStats as any)?.featuredBusinesses || 0).toLocaleString()}</div>
            <div className="text-num-medium-gray">Businesses Featured</div>
          </div>
          <div data-testid="stat-cities">
            <div className="text-3xl font-bold text-num-teal">{((platformStats as any)?.totalCities || 0).toLocaleString()}</div>
            <div className="text-num-medium-gray">Cities Covered</div>
          </div>
        </div>
      </div>
    </section>
  );
}