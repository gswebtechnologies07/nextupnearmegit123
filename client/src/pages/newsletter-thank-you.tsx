import { useEffect } from "react";
import { Link } from "wouter";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { PageSEO } from "@/components/seo/PageSEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  Mail, 
  Calendar, 
  Share2,
  ArrowRight,
  Sparkles,
  Gift,
  Users,
  ExternalLink
} from "lucide-react";

export default function NewsletterThankYou() {
  useEffect(() => {
    // Track conversion event for analytics
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'newsletter_signup', {
        event_category: 'Newsletter',
        event_label: 'Signup Complete'
      });
    }
  }, []);

  const nextSteps = [
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Check Your Email",
      description: "We've sent a welcome email with all the details about your free monthly newsletter.",
      action: "Check Email Inbox"
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Mark Your Calendar",
      description: "Your first newsletter arrives on the 1st of next month with all the latest local openings.",
      action: "Add to Calendar"
    },
    {
      icon: <Share2 className="w-6 h-6" />,
      title: "Share with Friends",
      description: "Know someone who loves discovering new places? Share NextUpNearMe with them!",
      action: "Share Now"
    }
  ];

  const shareUrl = "https://www.nextupnearme.com/newsletter";
  const shareText = "I just signed up for NextUpNearMe's free newsletter to discover new businesses opening in my city! 🏪✨";

  const handleShare = (platform: string) => {
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
      email: `mailto:?subject=${encodeURIComponent("Check out NextUpNearMe's Free Newsletter")}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`
    };
    
    window.open(urls[platform as keyof typeof urls], '_blank', 'width=600,height=400');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50 text-num-black">
      <PageSEO 
        title="Thank You - Newsletter Subscription Confirmed"
        description="Thank you for subscribing to NextUpNearMe's free monthly newsletter. You'll receive updates about new businesses and events in your city."
        canonical="https://www.nextupnearme.com/newsletter/thank-you"
      />
      
      <Header />
      
      {/* Hero Success Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            
            <Badge className="mb-6 bg-green-100 text-green-800 px-4 py-2 text-sm font-semibold">
              <Gift className="w-4 h-4 mr-2" />
              SUBSCRIPTION CONFIRMED
            </Badge>
            
            <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 mb-6">
              Welcome to the 
              <span className="bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent"> Community!</span>
            </h1>
            
            <p className="text-xl lg:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
              🎉 You're now subscribed to our <strong>free monthly newsletter</strong>! 
              You'll be among the first to discover new restaurants, shops, and events in your city.
            </p>
            
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-teal-600" />
                <span>4,200+ Subscribers</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-teal-600" />
                <span>Next newsletter: February 1st</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-600" />
                <span>100% Free Forever</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What Happens Next Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              What Happens Next?
            </h2>
            <p className="text-xl text-gray-600">
              Here's what to expect in the coming days
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {nextSteps.map((step, index) => (
              <Card key={index} className="text-center border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
                <CardHeader>
                  <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center text-teal-600 mb-4 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                    {step.icon}
                  </div>
                  <CardTitle className="text-xl font-semibold">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-6">{step.description}</p>
                  <Badge variant="outline" className="text-teal-600 border-teal-600">
                    {step.action}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Share Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Love Local Discoveries? Share the Love!
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Help your friends discover new businesses in their cities too
          </p>
          
          <Card className="shadow-xl border-0 max-w-2xl mx-auto">
            <CardContent className="p-8">
              <div className="flex items-center justify-center gap-2 mb-6">
                <Share2 className="w-6 h-6 text-teal-600" />
                <h3 className="text-xl font-semibold">Share NextUpNearMe</h3>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button
                  onClick={() => handleShare('facebook')}
                  variant="outline"
                  className="border-blue-600 text-blue-600 hover:bg-blue-50"
                >
                  Facebook
                </Button>
                <Button
                  onClick={() => handleShare('twitter')}
                  variant="outline"
                  className="border-sky-500 text-sky-500 hover:bg-sky-50"
                >
                  Twitter
                </Button>
                <Button
                  onClick={() => handleShare('linkedin')}
                  variant="outline"
                  className="border-blue-700 text-blue-700 hover:bg-blue-50"
                >
                  LinkedIn
                </Button>
                <Button
                  onClick={() => handleShare('email')}
                  variant="outline"
                  className="border-gray-600 text-gray-600 hover:bg-gray-50"
                >
                  Email
                </Button>
              </div>
              
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 italic">
                  "{shareText}"
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Explore Now Section */}
      <section className="py-16 bg-gradient-to-r from-teal-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Don't Wait for the Newsletter
          </h2>
          <p className="text-xl text-teal-100 mb-8">
            Start exploring what's opening near you right now!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button className="bg-white text-teal-600 hover:bg-gray-100 text-lg px-8 py-4 font-semibold">
                <ArrowRight className="w-5 h-5 mr-2" />
                Explore Your City Now
              </Button>
            </Link>
            
            <Link href="/newsletter/preview">
              <Button 
                variant="outline" 
                className="border-white text-white hover:bg-white hover:text-teal-600 text-lg px-8 py-4 font-semibold"
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                See What's Inside
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}