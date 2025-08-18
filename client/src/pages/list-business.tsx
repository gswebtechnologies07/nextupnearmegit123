import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Calendar, Star, Users, Building, Check, Crown, Zap, MapPin, Clock, DollarSign } from "lucide-react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ScrollToTop from "@/components/ui/scroll-to-top";

// Selection step schema
const selectionFormSchema = z.object({
  listingType: z.enum(["business", "event"]),
  businessType: z.enum(["new", "relocating", "expansion"]).optional(),
  eventType: z.enum(["event", "grand-opening", "promotion"]).optional(),
});

// Full form schema for details step
const listingFormSchema = z.object({
  listingType: z.enum(["business", "event"]),
  businessType: z.enum(["new", "relocating", "expansion"]).optional(),
  eventType: z.enum(["event", "grand-opening", "promotion"]).optional(),
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipCode: z.string().min(5, "Valid ZIP code required"),
  openingDate: z.string().optional(),
  estimatedTimeframe: z.string().optional(),
  description: z.string().optional(),
  website: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
});

type SelectionFormData = z.infer<typeof selectionFormSchema>;
type FormData = z.infer<typeof listingFormSchema>;

export default function ListBusiness() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<"selection" | "details" | "preview" | "tier2" | "tier3" | "confirmation">("selection");
  const [selectedTier, setSelectedTier] = useState<"free" | "tier2" | "tier3">("free");
  const [featuredSlotsAvailable, setFeaturedSlotsAvailable] = useState(true);
  const { toast } = useToast();

  const selectionForm = useForm<SelectionFormData>({
    resolver: zodResolver(selectionFormSchema),
    defaultValues: {
      listingType: "business",
      businessType: "new",
      eventType: "event",
    },
  });

  const form = useForm<FormData>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      listingType: "business",
      businessType: "new",
      eventType: "event",
    },
  });

  const submitMutation = useMutation({
    mutationFn: (data: FormData & { tier: string }) =>
      apiRequest('/api/businesses', 'POST', data),
    onSuccess: () => {
      setCurrentStep("confirmation");
      toast({
        title: "Listing submitted successfully!",
        description: "Your listing will be reviewed and published soon.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSelectionSubmit = (data: SelectionFormData) => {
    // Copy selection data to main form
    form.setValue("listingType", data.listingType);
    if (data.businessType) form.setValue("businessType", data.businessType);
    if (data.eventType) form.setValue("eventType", data.eventType);
    setCurrentStep("details");
  };

  const handleStepSubmit = (data: FormData) => {
    if (currentStep === "details") {
      setCurrentStep("preview");
    } else if (currentStep === "preview" && selectedTier === "free") {
      submitMutation.mutate({ ...data, tier: "free" });
    } else if (currentStep === "tier2") {
      submitMutation.mutate({ ...data, tier: "tier2" });
    } else if (currentStep === "tier3") {
      submitMutation.mutate({ ...data, tier: "tier3" });
    }
  };

  const watchedListingType = selectionForm.watch("listingType");

  // Step 1: Selection
  if (currentStep === "selection") {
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

        {/* Selection Header */}
        <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="selection-title">
              What would you like to list?
            </h1>
            <p className="text-xl text-slate-custom">
              Choose the type of listing to get started
            </p>
          </div>
        </section>

        {/* Selection Options */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <Form {...selectionForm}>
              <form onSubmit={selectionForm.handleSubmit(handleSelectionSubmit)} className="space-y-8">
                <FormField
                  control={selectionForm.control}
                  name="listingType"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Business Option */}
                        <Card 
                          className={`cursor-pointer border-2 transition-all ${
                            field.value === "business" 
                              ? "border-primary bg-primary/5" 
                              : "border-gray-200 hover:border-primary/50"
                          }`}
                          onClick={() => field.onChange("business")}
                          data-testid="card-business-option"
                        >
                          <CardHeader className="text-center pb-4">
                            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                              <Building className="w-8 h-8 text-primary" />
                            </div>
                            <CardTitle className="text-2xl">Business</CardTitle>
                            <CardDescription>
                              New business, relocation, or expansion
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {field.value === "business" && (
                              <FormField
                                control={selectionForm.control}
                                name="businessType"
                                render={({ field: businessTypeField }) => (
                                  <FormItem>
                                    <FormLabel>Business Type</FormLabel>
                                    <Select
                                      onValueChange={businessTypeField.onChange}
                                      defaultValue={businessTypeField.value}
                                    >
                                      <FormControl>
                                        <SelectTrigger data-testid="select-business-type">
                                          <SelectValue placeholder="Select business type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="new">New Business</SelectItem>
                                        <SelectItem value="relocating">Relocating</SelectItem>
                                        <SelectItem value="expansion">Expansion</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            )}
                          </CardContent>
                        </Card>

                        {/* Event Option */}
                        <Card 
                          className={`cursor-pointer border-2 transition-all ${
                            field.value === "event" 
                              ? "border-primary bg-primary/5" 
                              : "border-gray-200 hover:border-primary/50"
                          }`}
                          onClick={() => field.onChange("event")}
                          data-testid="card-event-option"
                        >
                          <CardHeader className="text-center pb-4">
                            <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                              <Calendar className="w-8 h-8 text-accent" />
                            </div>
                            <CardTitle className="text-2xl">Event or Promotion</CardTitle>
                            <CardDescription>
                              Event, grand opening, or special promotion
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {field.value === "event" && (
                              <FormField
                                control={selectionForm.control}
                                name="eventType"
                                render={({ field: eventTypeField }) => (
                                  <FormItem>
                                    <FormLabel>Event Type</FormLabel>
                                    <Select
                                      onValueChange={eventTypeField.onChange}
                                      defaultValue={eventTypeField.value}
                                    >
                                      <FormControl>
                                        <SelectTrigger data-testid="select-event-type">
                                          <SelectValue placeholder="Select event type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="event">Event</SelectItem>
                                        <SelectItem value="grand-opening">Grand Opening</SelectItem>
                                        <SelectItem value="promotion">Special Promotion</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            )}
                          </CardContent>
                        </Card>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="text-center">
                  <Button 
                    type="submit" 
                    size="lg"
                    className="bg-primary hover:bg-primary/90 px-8 py-3"
                    data-testid="button-continue-selection"
                  >
                    Continue
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </section>

        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  // Default fallback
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
          <h1 className="text-4xl md:text-5xl font-bold text-dark-navy mb-6" data-testid="list-business-title">
            List Your Business or Event
          </h1>
          <p className="text-xl text-slate-custom mb-8" data-testid="list-business-subtitle">
            Get discovered before you open. Build excitement and gather followers for your upcoming business or event.
          </p>
          <Button 
            onClick={() => setCurrentStep("selection")}
            className="bg-primary hover:bg-primary/90 text-white px-8 py-4 text-lg font-semibold rounded-xl"
            data-testid="button-start-listing"
          >
            <Plus className="mr-2" size={20} />
            Start Your Free Listing
          </Button>
        </div>
      </section>

      {/* Listing Types */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12" data-testid="listing-types-title">
            Choose Your Listing Type
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Business Listing */}
            <div className="bg-white border-2 border-gray-200 rounded-xl p-8 hover:border-primary/50 transition-colors">
              <div className="text-center">
                <Building className="mx-auto text-primary mb-4" size={48} />
                <h3 className="text-2xl font-bold text-dark-navy mb-4">Business Listing</h3>
                <p className="text-slate-custom mb-6">
                  New business, relocation, or expansion? Let locals know about your upcoming opening.
                </p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>• Restaurant, retail, services</li>
                  <li>• Grand openings & relocations</li>
                  <li>• Business expansions</li>
                  <li>• Franchise locations</li>
                </ul>
                <Button 
                  onClick={() => {
                    form.setValue("listingType", "business");
                    setCurrentStep("selection");
                  }}
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-list-business"
                >
                  List Business
                </Button>
              </div>
            </div>
            
            {/* Event Listing */}
            <div className="bg-white border-2 border-gray-200 rounded-xl p-8 hover:border-primary/50 transition-colors">
              <div className="text-center">
                <Calendar className="mx-auto text-primary mb-4" size={48} />
                <h3 className="text-2xl font-bold text-dark-navy mb-4">Event Listing</h3>
                <p className="text-slate-custom mb-6">
                  Promote your upcoming event, festival, or special promotion to the community.
                </p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>• Community events & festivals</li>
                  <li>• Grand opening celebrations</li>
                  <li>• Special promotions</li>
                  <li>• Pop-up experiences</li>
                </ul>
                <Button 
                  onClick={() => {
                    form.setValue("listingType", "event");
                    setCurrentStep("selection");
                  }}
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-list-event"
                >
                  List Event
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12" data-testid="pricing-title">
            Choose Your Visibility Level
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Tier */}
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="text-center">
                <h3 className="text-xl font-bold text-dark-navy mb-2">Basic Listing</h3>
                <div className="text-3xl font-bold text-dark-navy mb-4">FREE</div>
                <p className="text-slate-custom mb-6">Perfect for getting started</p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>✓ Basic listing information</li>
                  <li>✓ Opening date & location</li>
                  <li>✓ Contact details</li>
                  <li>✓ Search visibility</li>
                </ul>
                <Button 
                  onClick={() => setCurrentStep("selection")}
                  variant="outline"
                  className="w-full"
                  data-testid="button-free-listing"
                >
                  Get Started Free
                </Button>
              </div>
            </div>
            
            {/* Tier 2 */}
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="text-center">
                <h3 className="text-xl font-bold text-dark-navy mb-2">Enhanced Listing</h3>
                <div className="text-3xl font-bold text-primary mb-4">$9.99</div>
                <p className="text-slate-custom mb-6">Stand out from the crowd</p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>✓ Everything in Basic</li>
                  <li>✓ Multiple photos</li>
                  <li>✓ Detailed description</li>
                  <li>✓ Special offers section</li>
                  <li>✓ Higher search ranking</li>
                </ul>
                <Button 
                  onClick={() => setCurrentStep("selection")}
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-enhanced-listing"
                >
                  Choose Enhanced
                </Button>
              </div>
            </div>
            
            {/* Tier 3 */}
            <div className="bg-primary/5 rounded-xl p-8 border-2 border-primary relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <div className="bg-primary text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center">
                  <Star size={16} className="mr-1" />
                  Most Popular
                </div>
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-dark-navy mb-2">Featured Listing</h3>
                <div className="text-3xl font-bold text-primary mb-4">$29.99</div>
                <p className="text-slate-custom mb-6">Maximum visibility & features</p>
                <ul className="text-left space-y-2 text-slate-custom mb-6">
                  <li>✓ Everything in Enhanced</li>
                  <li>✓ Featured badge</li>
                  <li>✓ Homepage spotlight</li>
                  <li>✓ Newsletter inclusion</li>
                  <li>✓ Social media promotion</li>
                  <li>✓ Priority customer support</li>
                </ul>
                <Button 
                  onClick={() => setCurrentStep("selection")}
                  className="w-full bg-primary hover:bg-primary/90"
                  data-testid="button-featured-listing"
                >
                  Go Featured
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12" data-testid="benefits-title">
            Why List With NextUpNearMe?
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary" size={32} />
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Build Community</h3>
              <p className="text-slate-custom">Connect with locals before you open</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📈</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Generate Buzz</h3>
              <p className="text-slate-custom">Create excitement for your opening</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Reach Customers</h3>
              <p className="text-slate-custom">Target people actively looking for new places</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚀</span>
              </div>
              <h3 className="text-lg font-bold text-dark-navy mb-2">Launch Strong</h3>
              <p className="text-slate-custom">Start with a built-in customer base</p>
            </div>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-dark-navy text-center mb-12">
            Success Stories
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6">
              <div className="flex items-center mb-4">
                <div className="text-3xl mr-3">☕</div>
                <div>
                  <h4 className="font-bold text-dark-navy">Sunrise Café</h4>
                  <p className="text-sm text-slate-custom">Austin, TX</p>
                </div>
              </div>
              <p className="text-slate-custom mb-4">
                "We gathered 500+ followers before opening day. The grand opening was packed!"
              </p>
              <div className="text-primary font-semibold">📈 500+ followers gained</div>
            </div>
            
            <div className="bg-white rounded-xl p-6">
              <div className="flex items-center mb-4">
                <div className="text-3xl mr-3">🧘</div>
                <div>
                  <h4 className="font-bold text-dark-navy">Zen Yoga Studio</h4>
                  <p className="text-sm text-slate-custom">Portland, OR</p>
                </div>
              </div>
              <p className="text-slate-custom mb-4">
                "Featured listing brought amazing exposure. Membership pre-sales exceeded expectations!"
              </p>
              <div className="text-primary font-semibold">💰 150% pre-sale goal achieved</div>
            </div>
            
            <div className="bg-white rounded-xl p-6">
              <div className="flex items-center mb-4">
                <div className="text-3xl mr-3">🍕</div>
                <div>
                  <h4 className="font-bold text-dark-navy">Tony's Pizza</h4>
                  <p className="text-sm text-slate-custom">Chicago, IL</p>
                </div>
              </div>
              <p className="text-slate-custom mb-4">
                "The weekly digest drove consistent traffic. We had lines out the door on opening day!"
              </p>
              <div className="text-primary font-semibold">🎯 1000+ customers first week</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
}