import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, MapPin, Building, Calendar } from "lucide-react";
import { useLocation } from "wouter";
import { FORMATTED_STATS } from "@shared/stats-config";

export default function About() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-white text-slate-custom">
      <Header />
      
      {/* Back Button */}
      <div className="bg-gray-50 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            onClick={() => setLocation('/')}
            className="flex items-center space-x-2 text-slate-custom hover:text-primary"
            data-testid="button-back-home"
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </Button>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-dark-navy mb-6" data-testid="about-title">
            About NextUpNearMe
          </h1>
          <p className="text-xl text-slate-custom mb-8" data-testid="about-subtitle">
            Connecting communities with upcoming businesses and events, city by city.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="prose prose-lg max-w-none">
            <h2 className="text-3xl font-bold text-dark-navy mb-6" data-testid="mission-title">
              Our Mission
            </h2>
            <p className="text-lg text-slate-custom mb-6" data-testid="mission-description">
              NextUpNearMe was founded on the belief that local businesses deserve a spotlight before they open their doors. 
              Every new restaurant, store, service, or event represents an opportunity to strengthen our communities and create 
              meaningful connections between business owners and the people they'll serve.
            </p>
            <p className="text-lg text-slate-custom mb-8" data-testid="mission-vision">
              We help people discover upcoming businesses and events in their city while giving entrepreneurs the visibility 
              they need to build excitement and gather a following before their grand opening.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div className="bg-white p-6 rounded-xl shadow-sm" data-testid="stat-businesses">
              <Building className="mx-auto text-primary mb-4" size={48} />
              <div className="text-3xl font-bold text-dark-navy">{FORMATTED_STATS.totalListings}</div>
              <div className="text-slate-custom">Businesses Listed</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm" data-testid="stat-cities">
              <MapPin className="mx-auto text-primary mb-4" size={48} />
              <div className="text-3xl font-bold text-dark-navy">{FORMATTED_STATS.totalCities}</div>
              <div className="text-slate-custom">Cities Covered</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm" data-testid="stat-subscribers">
              <Users className="mx-auto text-primary mb-4" size={48} />
              <div className="text-3xl font-bold text-dark-navy">{FORMATTED_STATS.weeklySubscribers}</div>
              <div className="text-slate-custom">Weekly Subscribers</div>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm" data-testid="stat-events">
              <Calendar className="mx-auto text-primary mb-4" size={48} />
              <div className="text-3xl font-bold text-dark-navy">1,205</div>
              <div className="text-slate-custom">Events This Month</div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Started */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy mb-8 text-center" data-testid="story-title">
            How It All Started
          </h2>
          <div className="bg-gray-50 p-8 rounded-xl">
            <blockquote className="text-lg italic text-slate-custom mb-6" data-testid="founder-story">
              "I was walking through my neighborhood and saw a 'Coming Soon' sign for a new coffee store. 
              I was excited but had no way to know when it would actually open or what to expect. That's when 
              I realized there was a gap - people want to know about new businesses before they open, and 
              business owners need that early community support."
            </blockquote>
            <div className="flex items-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mr-4">
                <span className="text-2xl font-bold text-primary">NM</span>
              </div>
              <div>
                <div className="font-semibold text-dark-navy">NextUpNearMe Founder</div>
                <div className="text-slate-custom">Community Builder & Entrepreneur</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy mb-12 text-center" data-testid="values-title">
            Our Values
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center" data-testid="value-community">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-bold text-dark-navy mb-4">Community First</h3>
              <p className="text-slate-custom">
                We believe strong local communities are built through supporting local businesses and fostering connections.
              </p>
            </div>
            <div className="text-center" data-testid="value-transparency">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-bold text-dark-navy mb-4">Transparency</h3>
              <p className="text-slate-custom">
                Clear information about opening dates, services, and what to expect helps everyone make informed decisions.
              </p>
            </div>
            <div className="text-center" data-testid="value-support">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="text-primary" size={32} />
              </div>
              <h3 className="text-xl font-bold text-dark-navy mb-4">Local Support</h3>
              <p className="text-slate-custom">
                Every new business deserves a chance to succeed, and we're here to help them connect with their community.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}