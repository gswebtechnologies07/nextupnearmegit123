import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Calendar, Star, Users, Building, Check, Crown, Zap, MapPin, Clock, DollarSign, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ScrollToTop from "@/components/ui/scroll-to-top";

// Step 1: Selection schema
const selectionSchema = z.object({
  listingType: z.enum(["business", "event"]),
  businessType: z.enum(["new", "relocating", "expansion"]).optional(),
  eventType: z.enum(["event", "grand-opening", "promotion"]).optional(),
});

// Step 2: Basic Details schema
const basicDetailsSchema = z.object({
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
});

// Tier 2: Enhanced Details schema
const enhancedDetailsSchema = basicDetailsSchema.extend({
  website: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  socialMedia: z.string().optional(),
  hours: z.string().optional(),
});

type SelectionData = z.infer<typeof selectionSchema>;
type BasicDetailsData = z.infer<typeof basicDetailsSchema>;
type EnhancedDetailsData = z.infer<typeof enhancedDetailsSchema>;

export default function ListBusiness() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<"selection" | "basic-details" | "preview" | "tier2" | "tier3" | "confirmation">("selection");
  const [listingData, setListingData] = useState<Partial<EnhancedDetailsData>>({});
  const [selectedTier, setSelectedTier] = useState<"free" | "tier2" | "tier3">("free");
  const { toast } = useToast();

  const selectionForm = useForm<SelectionData>({
    resolver: zodResolver(selectionSchema),
    defaultValues: {
      listingType: "business",
      businessType: "new",
      eventType: "event",
    },
  });

  const basicForm = useForm<BasicDetailsData>({
    resolver: zodResolver(basicDetailsSchema),
    defaultValues: {
      listingType: "business",
    },
  });

  const enhancedForm = useForm<EnhancedDetailsData>({
    resolver: zodResolver(enhancedDetailsSchema),
    defaultValues: {
      listingType: "business",
    },
  });

  const submitMutation = useMutation({
    mutationFn: (data: EnhancedDetailsData & { tier: string }) =>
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

  const handleSelectionSubmit = (data: SelectionData) => {
    setListingData({ ...listingData, ...data });
    basicForm.setValue("listingType", data.listingType);
    if (data.businessType) basicForm.setValue("businessType", data.businessType);
    if (data.eventType) basicForm.setValue("eventType", data.eventType);
    setCurrentStep("basic-details");
  };

  const handleBasicDetailsSubmit = (data: BasicDetailsData) => {
    setListingData({ ...listingData, ...data });
    setCurrentStep("preview");
  };

  const handleTier2Submit = (data: EnhancedDetailsData) => {
    submitMutation.mutate({ ...data, tier: "tier2" });
  };

  const handlePublishFree = () => {
    const finalData = { ...listingData } as EnhancedDetailsData;
    submitMutation.mutate({ ...finalData, tier: "free" });
  };

  const handleUpgradeToTier3 = () => {
    const finalData = { ...listingData } as EnhancedDetailsData;
    submitMutation.mutate({ ...finalData, tier: "tier3" });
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

        {/* Step Header */}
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
                    Continue <ChevronRight className="ml-2" size={20} />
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

  // Step 2: Basic Details
  if (currentStep === "basic-details") {
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        <Header />
        
        {/* Back Button */}
        <div className="bg-gray-50 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep("selection")}
              className="flex items-center space-x-2 text-slate-custom hover:text-primary"
              data-testid="button-back-selection"
            >
              <ArrowLeft size={20} />
              <span>Back to Selection</span>
            </Button>
          </div>
        </div>

        {/* Step Header */}
        <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="basic-details-title">
              {listingData.listingType === "business" ? "Business Details" : "Event Details"}
            </h1>
            <p className="text-xl text-slate-custom">
              Tell us about your {listingData.listingType === "business" ? "business" : "event"}
            </p>
          </div>
        </section>

        {/* Basic Details Form */}
        <section className="py-16">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <Form {...basicForm}>
              <form onSubmit={basicForm.handleSubmit(handleBasicDetailsSubmit)} className="space-y-6">
                <FormField
                  control={basicForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {listingData.listingType === "business" ? "Business Name" : "Event/Promotion Title"}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={listingData.listingType === "business" ? "Enter business name" : "Enter event title"} 
                          {...field} 
                          data-testid="input-name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={basicForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {listingData.listingType === "business" ? "Type of Business" : "Category"}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder={listingData.listingType === "business" ? "e.g., Restaurant, Retail Store, Gym" : "e.g., Food Festival, Concert, Workshop"} 
                          {...field} 
                          data-testid="input-category"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={basicForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter street address" 
                            {...field} 
                            data-testid="input-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={basicForm.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter city" 
                            {...field} 
                            data-testid="input-city"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={basicForm.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter state" 
                            {...field} 
                            data-testid="input-state"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={basicForm.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>ZIP Code</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter ZIP code" 
                            {...field} 
                            data-testid="input-zipcode"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={basicForm.control}
                    name="openingDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {listingData.listingType === "business" ? "Opening Date" : "Event Date"}
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="date"
                            {...field} 
                            data-testid="input-opening-date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={basicForm.control}
                    name="estimatedTimeframe"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Or Estimated Timeframe</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-timeframe">
                              <SelectValue placeholder="Select timeframe" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="spring-2025">Spring 2025</SelectItem>
                            <SelectItem value="summer-2025">Summer 2025</SelectItem>
                            <SelectItem value="fall-2025">Fall 2025</SelectItem>
                            <SelectItem value="winter-2025">Winter 2025</SelectItem>
                            <SelectItem value="early-2026">Early 2026</SelectItem>
                            <SelectItem value="tbd">To Be Determined</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={basicForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief description of your business or event"
                          className="resize-none"
                          rows={3}
                          {...field} 
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="text-center">
                  <Button 
                    type="submit" 
                    size="lg"
                    className="bg-primary hover:bg-primary/90 px-8 py-3"
                    data-testid="button-continue-details"
                  >
                    Continue to Preview <ChevronRight className="ml-2" size={20} />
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

  // Step 3: Preview & Confirmation (Tier 1 Default)
  if (currentStep === "preview") {
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        <Header />
        
        {/* Back Button */}
        <div className="bg-gray-50 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep("basic-details")}
              className="flex items-center space-x-2 text-slate-custom hover:text-primary"
              data-testid="button-back-details"
            >
              <ArrowLeft size={20} />
              <span>Back to Details</span>
            </Button>
          </div>
        </div>

        {/* Preview Header */}
        <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="preview-title">
              Preview Your Listing
            </h1>
            <p className="text-xl text-slate-custom">
              Here's how your listing will appear to visitors
            </p>
          </div>
        </section>

        {/* Listing Preview */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Tier 1 Preview */}
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">Free Tier</Badge>
                    <span className="text-sm text-slate-custom">Current</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gray-200 h-40 rounded-lg flex items-center justify-center">
                      <span className="text-gray-500">Generic Image</span>
                    </div>
                    <h3 className="text-xl font-bold">{listingData.name}</h3>
                    <p className="text-slate-custom">{listingData.city}, {listingData.state}</p>
                    <Badge>{listingData.category}</Badge>
                    <p className="text-sm text-slate-custom">
                      {listingData.openingDate 
                        ? `Opening: ${new Date(listingData.openingDate).toLocaleDateString()}`
                        : `Estimated: ${listingData.estimatedTimeframe}`
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Upgrade Options */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-dark-navy mb-4">
                    Want to unlock your full listing?
                  </h3>
                  <p className="text-slate-custom mb-6">
                    Add description, logo, socials & contact info to stand out from the crowd.
                  </p>
                </div>

                <div className="space-y-4">
                  <Button
                    onClick={handlePublishFree}
                    variant="outline"
                    size="lg"
                    className="w-full"
                    disabled={submitMutation.isPending}
                    data-testid="button-publish-free"
                  >
                    Keep Free Tier & Publish
                  </Button>

                  <Button
                    onClick={() => setCurrentStep("tier2")}
                    size="lg"
                    className="w-full bg-primary hover:bg-primary/90"
                    data-testid="button-upgrade-tier2"
                  >
                    Upgrade to Enhanced ($9.99)
                  </Button>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-dark-navy mb-2">Enhanced Listing Includes:</h4>
                  <ul className="text-sm text-slate-custom space-y-1">
                    <li>• Custom logo & photos</li>
                    <li>• Full description & contact info</li>
                    <li>• Website & social media links</li>
                    <li>• Business hours</li>
                    <li>• Higher search ranking</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  // Tier 2: Enhanced Details
  if (currentStep === "tier2") {
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        <Header />
        
        {/* Back Button */}
        <div className="bg-gray-50 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep("preview")}
              className="flex items-center space-x-2 text-slate-custom hover:text-primary"
              data-testid="button-back-preview"
            >
              <ArrowLeft size={20} />
              <span>Back to Preview</span>
            </Button>
          </div>
        </div>

        {/* Tier 2 Header */}
        <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="tier2-title">
              Enhanced Listing Details
            </h1>
            <p className="text-xl text-slate-custom">
              Add more information to make your listing stand out
            </p>
            <div className="mt-4">
              <Badge className="bg-primary text-white text-lg px-4 py-2">
                $9.99 One-time Fee
              </Badge>
            </div>
          </div>
        </section>

        {/* Enhanced Form */}
        <section className="py-16">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <Form {...enhancedForm}>
              <form onSubmit={enhancedForm.handleSubmit(handleTier2Submit)} className="space-y-6">
                {/* Copy basic details to enhanced form */}
                <div className="grid md:grid-cols-2 gap-4">
                  <FormField
                    control={enhancedForm.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://yourwebsite.com" 
                            {...field} 
                            data-testid="input-website"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={enhancedForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="(555) 123-4567" 
                            {...field} 
                            data-testid="input-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={enhancedForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="contact@yourbusiness.com" 
                          {...field} 
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={enhancedForm.control}
                  name="socialMedia"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Social Media</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Instagram, Facebook, or other social links" 
                          {...field} 
                          data-testid="input-social"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={enhancedForm.control}
                  name="hours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hours of Operation</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Mon-Fri: 9AM-6PM, Sat-Sun: 10AM-4PM"
                          className="resize-none"
                          rows={3}
                          {...field} 
                          data-testid="textarea-hours"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="text-center">
                  <Button 
                    type="submit" 
                    size="lg"
                    className="bg-primary hover:bg-primary/90 px-8 py-3"
                    disabled={submitMutation.isPending}
                    data-testid="button-submit-tier2"
                  >
                    {submitMutation.isPending ? "Processing..." : "Pay $9.99 & Publish"}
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

  // Confirmation Page
  if (currentStep === "confirmation") {
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        <Header />
        
        {/* Success Message */}
        <section className="py-16">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="mb-8">
              <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="confirmation-title">
                Listing Submitted Successfully!
              </h1>
              <p className="text-xl text-slate-custom mb-8">
                Your listing will be reviewed and published within 24 hours.
              </p>
            </div>

            {/* Featured Upsell */}
            <Card className="border-2 border-accent bg-accent/5 mb-8">
              <CardHeader>
                <div className="flex items-center justify-center mb-4">
                  <Crown className="w-8 h-8 text-accent mr-2" />
                  <CardTitle className="text-2xl text-dark-navy">Get Featured!</CardTitle>
                </div>
                <CardDescription className="text-lg">
                  Be the first to appear in your category in {listingData.city}. 
                  Claim a Featured Listing for $29.99 (30 days of premium visibility).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-left">
                    <h4 className="font-semibold text-dark-navy mb-2">Featured Benefits:</h4>
                    <ul className="text-sm text-slate-custom space-y-1">
                      <li>• Appear first in search results</li>
                      <li>• Homepage spotlight on opening day</li>
                      <li>• Newsletter feature</li>
                      <li>• Social media promotion</li>
                      <li>• Priority customer support</li>
                    </ul>
                  </div>
                  <Button
                    onClick={handleUpgradeToTier3}
                    size="lg"
                    className="w-full bg-accent hover:bg-accent/90 text-dark-navy"
                    data-testid="button-upgrade-featured"
                  >
                    Upgrade to Featured - $29.99
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={() => setLocation('/')}
              variant="outline"
              size="lg"
              data-testid="button-back-home-final"
            >
              Back to Home
            </Button>
          </div>
        </section>

        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  // Default fallback
  return null;
}