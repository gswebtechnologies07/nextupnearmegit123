import { useState, useEffect } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AddressAutocomplete } from "@/components/ui/address-autocomplete";
import { StateSelect } from "@/components/ui/state-select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ImageUpload } from "@/components/ui/image-upload";
import { ArrowLeft, Building, Calendar, MapPin, Lock, Crown, Check, AlertCircle, ChevronRight, X } from "lucide-react";
import TierComparison from "@/components/tier-comparison";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ScrollToTop from "@/components/ui/scroll-to-top";
import DuplicateAlertDialog from "@/components/ui/duplicate-alert-dialog";
import { CategoryAutocomplete } from "@/components/ui/category-autocomplete";
import { EventTypeAutocomplete } from "@/components/ui/event-type-autocomplete";
import type { DuplicateCheckResult } from "@/types/duplicate-detection";

// Schemas for each step
const chooserSchema = z.object({
  listingType: z.enum(["business", "event"]),
  businessType: z.enum(["new", "relocating", "expansion"]).optional(),
  eventType: z.enum(["event", "promotion", "special"]).optional(),
});

const locationSchema = z.object({
  city: z.string().min(1, "City is required"),
  zipCode: z.string().min(5, "Valid ZIP code required"),
});

const businessFormSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  businessCategory: z.string().min(1, "Business category is required"),
  city: z.string().min(1, "City is required"),
  zipCode: z.string().min(5, "Valid ZIP code required"),
  address: z.string().min(1, "Address is required"),
  state: z.string().min(1, "State is required"),
  openingDate: z.string().optional(),
  estimatedTimeframe: z.string().optional(),

  // Required customer information fields
  description: z.string().min(1, "Business description is required").max(500, "Description must be 500 characters or less"),
  contactEmail: z.string().email("Valid email address is required").min(1, "Email address is required"),
  contactPhone: z.string().min(1, "Phone number is required"),
  website: z.string().optional(),
  socialMediaFacebook: z.string().optional(),
  socialMediaInstagram: z.string().optional(),
  socialMediaTwitter: z.string().optional(),
  socialMediaLinkedin: z.string().optional(),
  
  // Image uploads - highly recommended, up to 3 photos
  images: z.array(z.instanceof(File)).max(3, "Maximum 3 photos allowed").optional(),
}).refine((data) => data.openingDate || data.estimatedTimeframe, {
  message: "Either opening date or estimated timeframe is required",
  path: ["openingDate"],
});

const eventFormSchema = z.object({
  eventTitle: z.string().min(1, "Event title is required"),
  eventType: z.string().min(1, "Event type is required"),
  city: z.string().min(1, "City is required"),
  zipCode: z.string().min(5, "Valid ZIP code required"),
  address: z.string().optional(),
  isVirtual: z.boolean().default(false),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  isMultiDay: z.boolean().default(false),
  isRecurring: z.boolean().default(false),
  // Recurring event fields (conditional)
  recurrenceFrequency: z.string().optional(),
  recurrenceEndDate: z.string().optional(),
  // Tier 2 fields (optional)
  description: z.string().optional().refine((val) => !val || val.length <= 500, {
    message: "Description must be 500 characters or less"
  }),
  ticketLink: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  contactPhone: z.string().optional(),
  website: z.string().optional(),
  socialMediaFacebook: z.string().optional(),
  socialMediaInstagram: z.string().optional(),
  socialMediaTwitter: z.string().optional(),
  socialMediaLinkedin: z.string().optional(),
  
  // Image uploads - highly recommended, up to 3 photos
  images: z.array(z.instanceof(File)).max(3, "Maximum 3 photos allowed").optional(),
}).refine((data) => {
  if (data.isRecurring && !data.recurrenceFrequency) {
    return false;
  }
  return true;
}, {
  message: "Please select how often this event repeats",
  path: ["recurrenceFrequency"],
});

type ChooserData = z.infer<typeof chooserSchema>;
type LocationData = z.infer<typeof locationSchema>;
type BusinessFormData = z.infer<typeof businessFormSchema>;
type EventFormData = z.infer<typeof eventFormSchema>;

interface ListingData {
  listingType: "business" | "event";
  businessType?: string;
  eventType?: string;
  city: string;
  zipCode: string;
  formData: BusinessFormData | EventFormData;
  tier: "free" | "tier2" | "tier3";
  cityLaunched: boolean;
  businessId?: string; // Store business ID for upgrades
}

export default function ListBusiness() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<"chooser" | "form" | "preview" | "tier2-payment" | "thank-you">("chooser");
  const [showChooserModal, setShowChooserModal] = useState(false);
  const [listingData, setListingData] = useState<Partial<ListingData>>({});
  const [cityLaunched, setCityLaunched] = useState(true); // Mock - would check against API
  const [featuredSlotAvailable, setFeaturedSlotAvailable] = useState(true);
  // New state for upgrade flow
  const [upgradeStep, setUpgradeStep] = useState<'tier3' | 'tier2' | 'free'>('tier3'); // Check Featured availability for category/city
  const [duplicateFound, setDuplicateFound] = useState(false);
  const [duplicateData, setDuplicateData] = useState<DuplicateCheckResult | null>(null);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [isCheckingDuplicates, setIsCheckingDuplicates] = useState(false);
  // Date field toggle state
  const [dateFieldMode, setDateFieldMode] = useState<"both" | "date" | "timeframe">("both");
  const { toast } = useToast();
  
  // Check if user came from business landing page
  const urlParams = new URLSearchParams(window.location.search);
  const fromParam = urlParams.get('from');

  const chooserForm = useForm<ChooserData>({
    resolver: zodResolver(chooserSchema),
    defaultValues: {
      listingType: "business",
      businessType: "new",
      eventType: "event",
    },
  });

  const locationForm = useForm<LocationData>({
    resolver: zodResolver(locationSchema),
  });

  const businessForm = useForm<BusinessFormData>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: {
      businessName: "",
      businessCategory: "",
      city: "",
      zipCode: "",
      address: "",
      state: "",
      openingDate: "",
      estimatedTimeframe: "",
      description: "",
      contactEmail: "",
      contactPhone: "",
      website: "",
      socialMediaFacebook: "",
      socialMediaInstagram: "",
      socialMediaTwitter: "",
      socialMediaLinkedin: "",
      images: [],
    },
  });

  const eventForm = useForm<EventFormData>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      eventTitle: "",
      eventType: "",
      city: "",
      zipCode: "",
      address: "",
      isVirtual: false,
      startDate: "",
      endDate: "",
      isMultiDay: false,
      isRecurring: false,
      recurrenceFrequency: "",
      recurrenceEndDate: "",
      description: "",
      ticketLink: "",
      contactEmail: "",
      contactPhone: "",
      website: "",
      socialMediaFacebook: "",
      socialMediaInstagram: "",
      socialMediaTwitter: "",
      socialMediaLinkedin: "",
      images: [],
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/businesses', data);
      const result = await response.json();
      return result;
    },
    onSuccess: (business) => {
      // Store business ID for potential upgrades
      setListingData(prev => ({ ...prev, businessId: business.id }));
      
      setCurrentStep("thank-you");
      toast({
        title: "Listing submitted successfully!",
        description: listingData.tier === "free" 
          ? "Your listing will be reviewed and go live soon."
          : "Your enhanced listing is now live!",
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

  // Dynamic pricing data
  const [pricingData, setPricingData] = useState({
    tier2: { name: 'Enhanced', price: '$9.99' },
    tier3: { name: 'Featured', price: '$29.99' }
  });

  useEffect(() => {
    const fetchPricing = async () => {
      try {
        const response = await fetch('/api/admin/pricing-config');
        const configs = await response.json();
        
        const tier2Config = configs.find((config: any) => config.tier === 'tier2');
        const tier3Config = configs.find((config: any) => config.tier === 'tier3');
        
        setPricingData({
          tier2: {
            name: tier2Config?.name || 'Enhanced',
            price: tier2Config ? `$${(tier2Config.price / 100).toFixed(2)}` : '$9.99'
          },
          tier3: {
            name: tier3Config?.name || 'Featured', 
            price: tier3Config ? `$${(tier3Config.price / 100).toFixed(2)}` : '$29.99'
          }
        });
      } catch (error) {
        console.log('Failed to fetch pricing:', error);
      }
    };
    
    fetchPricing();
  }, []);

  // Initialize with modal
  useEffect(() => {
    setShowChooserModal(true);
  }, []);

  const handleChooserSubmit = (data: ChooserData) => {
    setListingData({ ...listingData, ...data });
    setShowChooserModal(false);
    setCurrentStep("form");
  };

  const handleFormSubmit = async (data: any) => {
    // Mock city launch check - would be API call
    const city = 'city' in data ? data.city : '';
    const isLaunched = city.toLowerCase() !== "coming-soon-city";
    setCityLaunched(isLaunched);
    
    // Real duplicate check
    if (listingData.listingType === "business") {
      await checkForDuplicates(data);
    } else {
      // For events, proceed directly
      setListingData({ 
        ...listingData, 
        formData: data,
        city: city,
        zipCode: 'zipCode' in data ? data.zipCode : '',
        cityLaunched: isLaunched 
      });
      setCurrentStep("preview");
    }
  };

  const checkForDuplicates = async (data: any) => {
    setIsCheckingDuplicates(true);
    
    try {
      const duplicateCheckRequest = {
        businessName: data.businessName,
        address: data.address,
        city: data.city,
        zipCode: data.zipCode,
        businessCategory: data.businessCategory
      };

      const response = await apiRequest("POST", "/api/businesses/check-duplicates", duplicateCheckRequest);
      const result: DuplicateCheckResult = await response.json();

      if (result.isDuplicate && result.matches.length > 0 && result.confidence === 'high') {
        // Only flag HIGH confidence duplicates (≥ 90% similarity)
        setDuplicateData(result);
        setShowDuplicateDialog(true);
        setDuplicateFound(true);
      } else {
        // No duplicates found OR low/medium confidence matches - proceed with submission
        await createFreeListingFirst(data);
      }
    } catch (error) {
      console.log("Duplicate check failed:", error);
      toast({
        title: "Warning",
        description: "Could not check for duplicates. Proceeding with submission.",
        variant: "default"
      });
      
      // Proceed even if duplicate check fails, create FREE listing first
      await createFreeListingFirst(data);
    } finally {
      setIsCheckingDuplicates(false);
    }
  };

  const handleDuplicateAction = async (action: 'claim_existing' | 'relocation' | 'expansion' | 'different_business') => {
    try {
      if (duplicateData?.flagId) {
        await apiRequest("POST", "/api/businesses/duplicate-action", {
          flagId: duplicateData.flagId,
          action
        });
      }

      if (action === 'different_business') {
        // Continue with normal submission - create FREE listing first
        const formData = listingData.formData || businessForm.getValues();
        await createFreeListingFirst(formData);
      } else {
        // For other actions, show appropriate message
        let message = "";
        switch (action) {
          case 'claim_existing':
            message = "We'll help you claim this existing listing. Please contact our support team.";
            break;
          case 'relocation':
            message = "We'll help you update the existing listing with your new location.";
            break;
          case 'expansion':
            message = "We'll create a new listing for your additional location.";
            break;
        }
        
        toast({
          title: "Action Recorded",
          description: message,
          variant: "default"
        });
        
        // Redirect to homepage or contact
        setLocation("/");
      }
    } catch (error) {
      console.log("Failed to record duplicate action:", error);
      toast({
        title: "Error",
        description: "Failed to record your action. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleContinueAnyway = () => {
    // User chose to continue despite potential duplicate
    const formData = listingData.formData || businessForm.getValues();
    setListingData({ 
      ...listingData, 
      formData,
      city: 'city' in formData ? formData.city : '',
      zipCode: 'zipCode' in formData ? formData.zipCode : '',
      cityLaunched: true 
    });
    setCurrentStep("preview");
    setShowDuplicateDialog(false);
  };

  const createFreeListingFirst = async (data: any) => {
    // Transform the form data to match business schema
    const businessData = {
      name: 'businessName' in data ? data.businessName : '',
      description: data.description || '',
      category: 'businessCategory' in data ? data.businessCategory : '',
      address: data.address || '',
      city: data.city || '',
      state: 'state' in data ? data.state : '',
      zipCode: data.zipCode || '',
      phone: 'contactPhone' in data ? data.contactPhone : '',
      email: 'contactEmail' in data ? data.contactEmail : '',
      website: 'website' in data ? data.website : '',
      socialMedia: {
        facebook: 'socialMediaFacebook' in data ? data.socialMediaFacebook : '',
        instagram: 'socialMediaInstagram' in data ? data.socialMediaInstagram : '',
        twitter: 'socialMediaTwitter' in data ? data.socialMediaTwitter : '',
        linkedin: 'socialMediaLinkedin' in data ? data.socialMediaLinkedin : '',
      },
      tier: "free" as const, // Always start as FREE
      status: "draft" as const, // Create in DRAFT status first
      openingDate: 'openingDate' in data && data.openingDate ? data.openingDate : null,
      ownerEmail: 'contactEmail' in data ? data.contactEmail : '',
      ownerName: 'businessName' in data ? data.businessName : '',
    };
    
    try {
      const response = await apiRequest("POST", "/api/businesses", businessData);
      const result = await response.json();
      
      // Store the business ID and form data for upgrades
      setListingData({ 
        ...listingData, 
        formData: data,
        city: data.city,
        zipCode: data.zipCode,
        businessId: result.id, // Store business ID for upgrades
        tier: "free",
        cityLaunched: true 
      });
      
      // Now show preview with upgrade options
      setCurrentStep("preview");
      
      // Draft created notification removed per user request
      
    } catch (error) {
      console.log("Failed to create draft listing:", error);
      
      // Get specific error message with field details
      let errorMessage = "Failed to create listing. Please try again.";
      
      if (error instanceof Error) {
        try {
          // Try to get detailed error from API response
          if ('response' in error) {
            const errorData = await (error as any).response.json();
            if (errorData.errors && Array.isArray(errorData.errors)) {
              // Show first few field errors
              const fieldErrors = errorData.errors.slice(0, 3).map((err: any) => 
                `${err.path?.join('.') || 'Field'}: ${err.message}`
              ).join(', ');
              errorMessage = `Please check: ${fieldErrors}`;
            } else {
              errorMessage = errorData.message || error.message;
            }
          } else {
            errorMessage = error.message;
          }
        } catch (parseError) {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handlePostFreeListing = async () => {
    if (!listingData.businessId) {
      toast({
        title: "Error",
        description: "No draft listing found. Please try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await apiRequest("PATCH", `/api/businesses/${listingData.businessId}/status`, {
        status: "pending", // Change from draft to pending (awaiting approval)
        reason: "User posted free listing",
        triggeredBy: "user"
      });
      
      if (response.ok) {
        toast({
          title: "Free Listing Posted!",
          description: "Your business is now awaiting admin approval.",
        });
        setCurrentStep("thank-you");
      } else {
        throw new Error("Failed to post listing");
      }
    } catch (error) {
      console.log("Failed to post free listing:", error);
      toast({
        title: "Error",
        description: "Failed to post listing. Please try again.",
        variant: "destructive",
      });
    }
  };


  const handleUpgradeToTier2 = () => {
    setCurrentStep("tier2-payment");
  };

  const handleTier2Payment = async () => {
    // ONLY allow upgrades - business must exist as free first
    if (!listingData.businessId) {
      toast({
        title: "Error",
        description: "Please submit your free listing first, then upgrade.",
        variant: "destructive",
      });
      return;
    }

    // Get dynamic pricing from admin config
    const tier2Price = parseFloat(pricingData.tier2.price.replace('$', '')) * 100; // Convert to cents

    // This is an upgrade - use payment intent flow
    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", {
        businessId: listingData.businessId,
        tier: "tier2",
        amount: tier2Price // Dynamic pricing from admin panel
      });
      
      const data = await response.json();
      
      // Redirect to Stripe Checkout page
      if (data.checkoutUrl) {
        // Redirect directly to Stripe's hosted checkout page
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("No checkout URL received");
      }
      
    } catch (error) {
      console.log("Failed to create payment intent:", error);
      toast({
        title: "Payment Error",
        description: "Failed to process upgrade payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleUpgradeToTier3 = async () => {
    // ONLY allow upgrades - business must exist as free first
    if (!listingData.businessId) {
      toast({
        title: "Error",
        description: "Please submit your free listing first, then upgrade.",
        variant: "destructive",
      });
      return;
    }

    // Get dynamic pricing from admin config
    const tier3Price = parseFloat(pricingData.tier3.price.replace('$', '')) * 100; // Convert to cents

    // This is an upgrade - use payment intent flow
    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", {
        businessId: listingData.businessId,
        tier: "tier3",
        amount: tier3Price // Dynamic pricing from admin panel
      });
      
      const data = await response.json();
      
      // Redirect to Stripe Checkout page
      if (data.checkoutUrl) {
        // Redirect directly to Stripe's hosted checkout page
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("No checkout URL received");
      }
      
    } catch (error: any) {
      console.log("Failed to create payment intent:", error);
      
      // Handle Featured availability error specifically
      if (error.status === 400) {
        const errorData = await error.response?.json().catch(() => ({}));
        if (errorData.message?.includes("Featured listings are full")) {
          toast({
            title: "Featured Listings Full",
            description: "This category already has the maximum Featured listings in your city. Enhanced is still available!",
            variant: "destructive",
          });
          // Automatically move to Enhanced tier when Featured is full
          setFeaturedSlotAvailable(false);
          setUpgradeStep('tier2');
          return;
        }
      }
      
      toast({
        title: "Payment Error",
        description: "Failed to process upgrade payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const watchedListingType = chooserForm.watch("listingType");

  // Scroll to top when step changes (for mobile navigation)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  // Check Featured availability and set initial upgrade step when on preview page
  useEffect(() => {
    if (currentStep === "preview" && listingData.listingType === "business" && listingData.formData) {
      const formData = listingData.formData as BusinessFormData;
      if (formData.city && formData.businessCategory) {
        // Check Featured availability for this category/city combination
        fetch(`/api/featured-availability/${encodeURIComponent(formData.city)}/${encodeURIComponent(formData.businessCategory)}`)
          .then(response => response.json())
          .then(data => {
            setFeaturedSlotAvailable(data.available);
            // If Featured is available, offer it first. If not, start with Enhanced
            setUpgradeStep(data.available ? 'tier3' : 'tier2');
            console.log(`Featured availability for ${formData.city}/${formData.businessCategory}:`, data);
          })
          .catch(error => {
            console.log('Failed to check Featured availability:', error);
            // Default to available on error
            setFeaturedSlotAvailable(true);
            setUpgradeStep('tier3');
          });
      }
    }
  }, [currentStep, listingData]);

  // Handle declining tier 3 upgrade
  const handleDeclineTier3 = () => {
    setUpgradeStep('tier2');
    toast({
      title: "No Problem!",
      description: "Let's see what Enhanced can offer you instead.",
    });
  };

  // Handle declining tier 2 upgrade
  const handleDeclineTier2 = () => {
    setUpgradeStep('free');
  };

  // Handle going back from tier 2 to tier 3 (if available)
  const handleGoBackToTier3 = () => {
    if (featuredSlotAvailable) {
      setUpgradeStep('tier3');
    }
  };

  // Chooser Modal
  if (showChooserModal) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <Card className="w-full max-w-[90vw] sm:max-w-lg mx-4">
          <CardHeader className="text-center">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">What would you like to list?</CardTitle>
                <CardDescription>Choose the type of listing to get started</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowChooserModal(false);
                  // Redirect back to business landing if that's where they came from
                  if (fromParam === 'business-landing') {
                    setLocation('/business-landing');
                  } else {
                    setLocation('/');
                  }
                }}
                data-testid="button-close-modal"
              >
                <X size={20} />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...chooserForm}>
              <form onSubmit={chooserForm.handleSubmit(handleChooserSubmit)} className="space-y-6">
                <FormField
                  control={chooserForm.control}
                  name="listingType"
                  render={({ field }) => (
                    <FormItem>
                      <div className="grid md:grid-cols-2 gap-4">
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
                          <CardHeader className="text-center pb-3">
                            <Building className="w-8 h-8 text-primary mx-auto mb-2" />
                            <CardTitle className="text-lg">New Business</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {field.value === "business" && (
                              <FormField
                                control={chooserForm.control}
                                name="businessType"
                                render={({ field: businessTypeField }) => (
                                  <FormItem>
                                    <Select
                                      onValueChange={businessTypeField.onChange}
                                      defaultValue={businessTypeField.value}
                                    >
                                      <FormControl>
                                        <SelectTrigger data-testid="select-business-type">
                                          <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="new">New Business</SelectItem>
                                        <SelectItem value="relocating">Relocation</SelectItem>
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
                          <CardHeader className="text-center pb-3">
                            <Calendar className="w-8 h-8 text-accent mx-auto mb-2" />
                            <CardTitle className="text-lg">Event / Promotion</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {field.value === "event" && (
                              <FormField
                                control={chooserForm.control}
                                name="eventType"
                                render={({ field: eventTypeField }) => (
                                  <FormItem>
                                    <Select
                                      onValueChange={eventTypeField.onChange}
                                      defaultValue={eventTypeField.value}
                                    >
                                      <FormControl>
                                        <SelectTrigger data-testid="select-event-type">
                                          <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="event">Event</SelectItem>
                                        <SelectItem value="promotion">Promotion</SelectItem>
                                        <SelectItem value="special">Special Offering</SelectItem>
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
                    className="bg-primary hover:bg-primary/90 px-8"
                    data-testid="button-continue-chooser"
                  >
                    Continue <ChevronRight className="ml-2" size={20} />
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    );
  }



  // Core Form Step
  if (currentStep === "form") {
    const isBusinessForm = listingData.listingType === "business";
    
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        {/* Hide header on mobile for subpages to maximize screen space */}
        <div className="hidden md:block">
          <Header />
        </div>
        
        {/* Back Button and Progress - Compact Layout */}
        <div className="bg-white pt-3 pb-6">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Back Button */}
            <div className="mb-3">
              <Button
                variant="ghost"
                onClick={() => setShowChooserModal(true)}
                className="p-2 text-gray-600 hover:text-num-teal"
                data-testid="button-back-chooser"
              >
                <ArrowLeft size={20} />
              </Button>
            </div>
            
            {/* Progress Indicator */}
            <div className="text-center mb-4">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <span className="ml-2 text-sm font-medium text-primary">Details</span>
                </div>
                <div className="w-8 h-0.5 bg-gray-300"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <span className="ml-2 text-sm font-medium text-gray-500">Preview</span>
                </div>
                <div className="w-8 h-0.5 bg-gray-300"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                  <span className="ml-2 text-sm font-medium text-gray-500">List</span>
                </div>
              </div>
              <p className="text-sm text-slate-custom">Step 1 of 3</p>
            </div>
            
            {/* Title and Description */}
            <div className="text-center">
              <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="form-title">
                {isBusinessForm ? (
                  listingData.businessType === "relocating" ? "Business Relocation Details" :
                  listingData.businessType === "expansion" ? "Business Expansion Details" :
                  "New Business Details"
                ) : (
                  listingData.eventType === "promotion" ? "Promotion Details" :
                  listingData.eventType === "special" ? "Special Event Details" :
                  "Event Details"
                )}
              </h1>
              <p className="text-xl text-slate-custom">
                Tell us about your {isBusinessForm ? (
                  listingData.businessType === "relocating" ? "business relocation" :
                  listingData.businessType === "expansion" ? "business expansion" :
                  "new business"
                ) : (
                  listingData.eventType === "promotion" ? "promotion" :
                  listingData.eventType === "special" ? "special event" :
                  "event"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Business Form */}
        {isBusinessForm && (
          <section className="pb-12">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
              <Form {...businessForm}>
                <form onSubmit={businessForm.handleSubmit(handleFormSubmit)} className="space-y-6">
                  <FormField
                    control={businessForm.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter your business name" 
                            {...field} 
                            data-testid="input-business-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={businessForm.control}
                    name="businessCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Type *</FormLabel>
                        <FormControl>
                          <CategoryAutocomplete
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="e.g., Hair Salons, Restaurants, Auto Repair"
                            data-testid="input-business-category"
                          />
                        </FormControl>
                        <FormDescription>
                          Choose from our categories or type a new one for admin review
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />



                  <FormField
                    control={businessForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address *</FormLabel>
                        <FormControl>
                          <AddressAutocomplete
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Enter street address"
                            data-testid="input-address"
                            onPlaceSelect={(place) => {
                              // Auto-fill city, state, zip if available
                              if (place.details?.address_components) {
                                const components = place.details.address_components;
                                const city = components.find((c: any) => c.types.includes('locality'))?.long_name;
                                const state = components.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name;
                                const zipCode = components.find((c: any) => c.types.includes('postal_code'))?.long_name;
                                
                                if (city) businessForm.setValue('city', city);
                                if (state) businessForm.setValue('state', state);
                                if (zipCode) businessForm.setValue('zipCode', zipCode);
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={businessForm.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City *</FormLabel>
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
                      control={businessForm.control}
                      name="zipCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP Code *</FormLabel>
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

                  <FormField
                    control={businessForm.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State *</FormLabel>
                        <FormControl>
                          <StateSelect
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Select state"
                            className="text-black data-[placeholder]:text-black"
                            data-testid="select-state"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4">
                    {/* Reset button when only one field is shown */}
                    {dateFieldMode !== "both" && (
                      <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                        <span className="text-sm text-gray-600">
                          {dateFieldMode === "date" ? "Using specific opening date" : "Using estimated timeframe"}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDateFieldMode("both");
                            businessForm.setValue("openingDate", "");
                            businessForm.setValue("estimatedTimeframe", "");
                          }}
                          className="flex items-center gap-1"
                          data-testid="reset-date-fields"
                        >
                          <X className="w-3 h-3" />
                          Show both options
                        </Button>
                      </div>
                    )}

                    <div className={`grid gap-4 ${dateFieldMode === "both" ? "md:grid-cols-2" : "grid-cols-1"}`}>
                      {(dateFieldMode === "both" || dateFieldMode === "date") && (
                        <FormField
                          control={businessForm.control}
                          name="openingDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Opening Date *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="date"
                                  {...field}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    if (e.target.value && dateFieldMode === "both") {
                                      setDateFieldMode("date");
                                      businessForm.setValue("estimatedTimeframe", "");
                                    }
                                  }}
                                  data-testid="input-opening-date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}

                      {(dateFieldMode === "both" || dateFieldMode === "timeframe") && (
                        <FormField
                          control={businessForm.control}
                          name="estimatedTimeframe"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Or Estimated Timeframe *</FormLabel>
                              <Select 
                                onValueChange={(value) => {
                                  field.onChange(value);
                                  if (value && dateFieldMode === "both") {
                                    setDateFieldMode("timeframe");
                                    businessForm.setValue("openingDate", "");
                                  }
                                }} 
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger className="text-black data-[placeholder]:text-black" data-testid="select-timeframe">
                                    <SelectValue placeholder="Select timeframe" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="spring-2025">Spring 2025</SelectItem>
                                  <SelectItem value="summer-2025">Summer 2025</SelectItem>
                                  <SelectItem value="fall-2025">Fall 2025</SelectItem>
                                  <SelectItem value="winter-2025">Winter 2025</SelectItem>
                                  <SelectItem value="early-2026">Early 2026</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </div>
                  
                  {businessForm.formState.errors.openingDate && (
                    <p className="text-red-500 text-sm text-center">
                      {businessForm.formState.errors.openingDate.message}
                    </p>
                  )}

                  {/* Customer Information Section */}
                  <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-dark-navy mb-4">Tell Your Customers More</h3>
                    <p className="text-sm text-slate-custom mb-4">
                      Help potential customers learn about your business and how to reach you.
                    </p>
                    
                    <div className="space-y-4">
                      <FormField
                        control={businessForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Description *</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Tell us about your business..." 
                                className="min-h-[100px]"
                                {...field} 
                                data-testid="input-description"
                              />
                            </FormControl>
                            <div className="flex justify-between items-center mt-1">
                              <FormMessage />
                              <span className="text-xs text-gray-500">
                                {field.value?.length || 0}/500 characters
                              </span>
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      {/* Image Upload Section */}
                      <FormField
                        control={businessForm.control}
                        name="images"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Photos (Highly Recommended)</FormLabel>
                            <FormControl>
                              <ImageUpload
                                value={field.value || []}
                                onChange={field.onChange}
                                maxFiles={3}
                                maxSizeMB={5}
                                data-testid="image-upload-business"
                              />
                            </FormControl>

                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={businessForm.control}
                          name="contactEmail"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contact Email *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="email"
                                  placeholder="contact@business.com" 
                                  {...field} 
                                  data-testid="input-contact-email"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={businessForm.control}
                          name="contactPhone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Contact Phone *</FormLabel>
                              <FormControl>
                                <Input 
                                  type="tel"
                                  placeholder="(555) 123-4567" 
                                  {...field} 
                                  data-testid="input-contact-phone"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={businessForm.control}
                        name="website"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <Input 
                                type="url"
                                placeholder="https://www.yourbusiness.com" 
                                {...field} 
                                data-testid="input-website"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Social Media Fields */}
                      <div>
                        <FormLabel className="text-base">Social Media Links (Optional)</FormLabel>
                        <p className="text-sm text-slate-custom mb-3">
                          Add your social media profiles to connect with customers
                        </p>
                        <div className="grid md:grid-cols-2 gap-4">
                          <FormField
                            control={businessForm.control}
                            name="socialMediaFacebook"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Facebook</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Your Facebook page name" 
                                    {...field} 
                                    data-testid="input-social-facebook"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={businessForm.control}
                            name="socialMediaInstagram"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Instagram</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Your Instagram handle" 
                                    {...field} 
                                    data-testid="input-social-instagram"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={businessForm.control}
                            name="socialMediaTwitter"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Twitter/X</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Your Twitter/X handle" 
                                    {...field} 
                                    data-testid="input-social-twitter"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={businessForm.control}
                            name="socialMediaLinkedin"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>LinkedIn</FormLabel>
                                <FormControl>
                                  <Input 
                                    placeholder="Your LinkedIn company name" 
                                    {...field} 
                                    data-testid="input-social-linkedin"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-center">
                    <Button 
                      type="submit" 
                      size="lg"
                      className="bg-primary hover:bg-primary/90 px-8"
                      disabled={isCheckingDuplicates}
                      data-testid="button-continue-form"
                    >
                      {isCheckingDuplicates ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                          <span className="sm:hidden">Checking...</span>
                          <span className="hidden sm:inline">Checking for duplicates...</span>
                        </>
                      ) : (
                        <>
                          <span className="sm:hidden">Continue</span>
                          <span className="hidden sm:inline">Continue to Preview</span>
                          <ChevronRight className="ml-2" size={20} />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </section>
        )}

        {/* Event Form */}
        {!isBusinessForm && (
          <section className="pb-12">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
              <Form {...eventForm}>
                <form onSubmit={eventForm.handleSubmit(handleFormSubmit)} className="space-y-6">
                  <FormField
                    control={eventForm.control}
                    name="eventTitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event/Promotion Title *</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter event or promotion title" 
                            {...field} 
                            data-testid="input-event-title"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={eventForm.control}
                    name="eventType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type *</FormLabel>
                        <FormControl>
                          <EventTypeAutocomplete
                            value={field.value}
                            onChange={field.onChange}
                            data-testid="input-event-type"
                          />
                        </FormControl>
                        <FormDescription>
                          Choose from event types, deals & offers, or coming soon categories
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={eventForm.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter city name" 
                              {...field} 
                              data-testid="input-event-city"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={eventForm.control}
                      name="zipCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>ZIP Code *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter ZIP code" 
                              {...field} 
                              data-testid="input-event-zipcode"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={eventForm.control}
                    name="isVirtual"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Virtual Event?</FormLabel>
                          <FormDescription>
                            Toggle if this is an online event
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-virtual"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {!eventForm.watch("isVirtual") && (
                    <FormField
                      control={eventForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Venue Address</FormLabel>
                          <FormControl>
                            <AddressAutocomplete
                              value={field.value || ""}
                              onChange={field.onChange}
                              placeholder="Enter venue address"
                              data-testid="input-venue-address"
                              onPlaceSelect={(place) => {
                                // Auto-fill city, state, zip if available for events
                                if (place.details?.address_components) {
                                  const components = place.details.address_components;
                                  const city = components.find((c: any) => c.types.includes('locality'))?.long_name;
                                  const zipCode = components.find((c: any) => c.types.includes('postal_code'))?.long_name;
                                  
                                  if (city) eventForm.setValue('city', city);
                                  if (zipCode) eventForm.setValue('zipCode', zipCode);
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={eventForm.control}
                      name="startDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Date *</FormLabel>
                          <FormControl>
                            <Input 
                              type="date"
                              {...field} 
                              data-testid="input-start-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={eventForm.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date (if multi-day)</FormLabel>
                          <FormControl>
                            <Input 
                              type="date"
                              {...field} 
                              data-testid="input-end-date"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Optional Information Section */}
                  <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
                    <h3 className="text-lg font-semibold text-dark-navy mb-4">Add More Details (Optional)</h3>
                    <p className="text-sm text-slate-custom mb-4">
                      Make your event more appealing with additional information and images.
                    </p>
                    
                    <div className="space-y-4">
                      <FormField
                        control={eventForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Event Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Tell us about your event..." 
                                className="min-h-[100px]"
                                {...field} 
                                data-testid="input-event-description"
                              />
                            </FormControl>
                            <div className="flex justify-between items-center mt-1">
                              <FormMessage />
                              <span className="text-xs text-gray-500">
                                {field.value?.length || 0}/500 characters
                              </span>
                            </div>
                          </FormItem>
                        )}
                      />
                      
                      {/* Image Upload Section */}
                      <FormField
                        control={eventForm.control}
                        name="images"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Event Photos (Highly Recommended)</FormLabel>
                            <FormControl>
                              <ImageUpload
                                value={field.value || []}
                                onChange={field.onChange}
                                maxFiles={3}
                                maxSizeMB={5}
                                data-testid="image-upload-event"
                              />
                            </FormControl>

                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <FormField
                    control={eventForm.control}
                    name="isRecurring"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                        <div className="space-y-0.5">
                          <FormLabel>Recurring Event?</FormLabel>
                          <FormDescription>
                            Toggle if this event happens regularly (weekly, monthly, etc.)
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-recurring"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Recurring Event Details - Show when recurring is enabled */}
                  {eventForm.watch("isRecurring") && (
                    <div className="space-y-4 bg-blue-50 border border-blue-200 p-4 rounded-lg">
                      <h4 className="font-medium text-dark-navy">Recurring Event Details</h4>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={eventForm.control}
                          name="recurrenceFrequency"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>How often does this repeat? *</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value} data-testid="select-recurrence-frequency">
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select frequency" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="daily">Daily</SelectItem>
                                  <SelectItem value="weekly">Weekly</SelectItem>
                                  <SelectItem value="bi-weekly">Every 2 weeks</SelectItem>
                                  <SelectItem value="monthly">Monthly</SelectItem>
                                  <SelectItem value="quarterly">Every 3 months</SelectItem>
                                  <SelectItem value="bi-annually">Every 6 months</SelectItem>
                                  <SelectItem value="annually">Annually</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={eventForm.control}
                          name="recurrenceEndDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>When does it stop recurring?</FormLabel>
                              <FormControl>
                                <Input
                                  type="date"
                                  {...field}
                                  data-testid="input-recurrence-end-date"
                                />
                              </FormControl>
                              <FormDescription>
                                Leave blank if it continues indefinitely
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}

                  <div className="text-center">
                    <Button 
                      type="submit" 
                      size="lg"
                      className="bg-primary hover:bg-primary/90 px-8"
                      data-testid="button-continue-event-form"
                    >
                      <span className="sm:hidden">Continue</span>
                      <span className="hidden sm:inline">Continue to Preview</span>
                      <ChevronRight className="ml-2" size={20} />
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </section>
        )}

        <Footer />
        <ScrollToTop />

        {/* Duplicate Alert Dialog - Available during form step */}
        {duplicateData && (
          <DuplicateAlertDialog
            isOpen={showDuplicateDialog}
            onClose={() => setShowDuplicateDialog(false)}
            matches={duplicateData.matches}
            confidence={duplicateData.confidence}
            onAction={handleDuplicateAction}
            onContinueAnyway={handleContinueAnyway}
          />
        )}
      </div>
    );
  }

  // Preview Page (Tier 2 is offered here)
  if (currentStep === "preview") {
    const isBusinessListing = listingData.listingType === "business";
    const formData = listingData.formData as BusinessFormData | EventFormData;
    
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        {/* Hide header on mobile for subpages to maximize screen space */}
        <div className="hidden md:block">
          <Header />
        </div>
        
        {/* Back Button - Arrow Only - sticky on mobile */}
        <div className="bg-gray-50 py-3 sticky top-0 md:static z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Button
              variant="ghost"
              onClick={() => setCurrentStep("form")}
              className="p-2 text-gray-600 hover:text-num-teal"
              data-testid="button-back-form"
            >
              <ArrowLeft size={20} />
            </Button>
          </div>
        </div>

        {/* Preview Header */}
        <section className="py-16 bg-gradient-to-br from-primary/10 to-accent/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-center space-x-2">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    ✓
                  </div>
                  <span className="ml-2 text-sm font-medium text-green-600">Details</span>
                </div>
                <div className="w-8 h-0.5 bg-green-500"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <span className="ml-2 text-sm font-medium text-primary">Preview</span>
                </div>
                <div className="w-8 h-0.5 bg-gray-300"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                  <span className="ml-2 text-sm font-medium text-gray-500">List</span>
                </div>
              </div>
              <p className="text-sm text-slate-custom mt-2">Step 2 of 3</p>
            </div>
            
            <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="preview-title">
              Preview Your Listing
            </h1>
            <p className="text-xl text-slate-custom">
              Here's how your listing will appear to visitors
            </p>
          </div>
        </section>

        {/* Preview Content */}
        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Tier 1 Preview */}
              <div className="space-y-6">
                <Card className="border-2 border-gray-200">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      {/* Tier badge removed */}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Preview Image */}
                    <div className="bg-gray-200 h-48 rounded-lg flex items-center justify-center">
                      <span className="text-gray-500">Generic Image</span>
                    </div>
                    
                    {/* Basic Info */}
                    <div>
                      <h3 className="text-xl font-bold text-dark-navy">
                        {isBusinessListing 
                          ? (formData as BusinessFormData).businessName
                          : (formData as EventFormData).eventTitle
                        }
                      </h3>
                      <p className="text-slate-custom flex items-center mt-1">
                        <MapPin size={16} className="mr-1" />
                        {listingData.city}, {isBusinessListing ? (formData as BusinessFormData).state : "State"}
                      </p>
                    </div>

                    {/* Category Badge */}
                    <Badge className="bg-primary/10 text-primary">
                      {isBusinessListing 
                        ? (formData as BusinessFormData).businessCategory
                        : (formData as EventFormData).eventType
                      }
                    </Badge>

                    {/* Date Info */}
                    <div className="text-sm text-slate-custom">
                      {isBusinessListing ? (
                        (formData as BusinessFormData).openingDate ? (
                          <span>Opening: {new Date((formData as BusinessFormData).openingDate!).toLocaleDateString()}</span>
                        ) : (
                          <span>Estimated: {(formData as BusinessFormData).estimatedTimeframe}</span>
                        )
                      ) : (
                        <span>Event Date: {new Date((formData as EventFormData).startDate).toLocaleDateString()}</span>
                      )}
                    </div>

                    {/* Locked Sections */}
                    <div className="space-y-3 opacity-50">
                      <div className="flex items-center text-gray-500">
                        <Lock size={16} className="mr-2" />
                        <span>Description (Upgrade to unlock)</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Lock size={16} className="mr-2" />
                        <span>Contact Information (Upgrade to unlock)</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Lock size={16} className="mr-2" />
                        <span>Website & Social Media (Upgrade to unlock)</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <Lock size={16} className="mr-2" />
                        <span>Photos & Map (Upgrade to unlock)</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Step-by-Step Upgrade Options */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-dark-navy mb-4">
                    {upgradeStep === 'tier3' ? 'Featured Spot Available!' : 
                     upgradeStep === 'tier2' ? 'Unlock Your Full Listing?' : 
                     'Continue with Free Listing?'}
                  </h2>
                  <p className="text-lg text-slate-custom mb-6">
                    {upgradeStep === 'tier3' ? 'Be the ONLY featured business in your category. Limited availability!' : 
                     upgradeStep === 'tier2' ? 'Add description, contact info, website & socials, photos, and map. More complete listings get more views.' : 
                     'Your free listing is ready to post. You can always upgrade later!'}
                  </p>
                </div>

                {/* Featured (Tier 3) Option - Show first if available */}
                {upgradeStep === 'tier3' && featuredSlotAvailable && (
                  <Card className="border-2 border-accent bg-gradient-to-br from-yellow-50 to-amber-50">
                    <CardHeader>
                      <div className="flex items-center justify-center mb-4">
                        <Crown className="w-8 h-8 text-accent mr-2" />
                        <CardTitle className="text-2xl text-dark-navy">{pricingData.tier3.name} Listing - {pricingData.tier3.price}</CardTitle>
                      </div>
                      <CardDescription className="text-lg text-center">
                        Exclusive placement - Only one featured business per category in your city!
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-6">
                        <div className="flex items-center mb-2">
                          <Lock className="w-5 h-5 text-blue-600 mr-2" />
                          <h4 className="font-semibold text-blue-800">🎯 Exclusive Business Dashboard Access</h4>
                        </div>
                        <p className="text-sm text-blue-700">
                          Only Featured businesses receive login credentials and access to a professional dashboard for managing listings and viewing analytics.
                        </p>
                      </div>
                      
                      <div className="text-left mb-6">
                        <h4 className="font-semibold text-dark-navy mb-3">Featured Benefits:</h4>
                        <ul className="text-sm text-slate-custom space-y-2">
                          <li className="flex items-start">
                            <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div><strong>Business dashboard login account</strong> - Manage your listing & view analytics</div>
                          </li>
                          <li className="flex items-start">
                            <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div><strong>Exclusive placement</strong> - Only one featured business per category</div>
                          </li>
                          <li className="flex items-start">
                            <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div><strong>Top placement</strong> in your business category</div>
                          </li>
                          <li className="flex items-start">
                            <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div><strong>Homepage spotlight</strong> on opening day</div>
                          </li>
                          <li className="flex items-start">
                            <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div><strong>Newsletter feature inclusion</strong></div>
                          </li>
                          <li className="flex items-start">
                            <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                            <div><strong>Social media promotion</strong></div>
                          </li>
                        </ul>
                      </div>

                      <div className="space-y-3">
                        <Button
                          onClick={handleUpgradeToTier3}
                          size="lg"
                          className="w-full bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold"
                          data-testid="button-upgrade-tier3"
                        >
                          🌟 Claim Featured Spot - {pricingData.tier3.price}
                        </Button>
                        <Button
                          onClick={handleDeclineTier3}
                          variant="outline"
                          size="lg"
                          className="w-full border-gray-300 text-gray-600 hover:bg-gray-50"
                          data-testid="button-decline-tier3"
                        >
                          No Thanks, continue to free listing
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Enhanced (Tier 2) Option - Show after declining Tier 3 or if Tier 3 unavailable */}
                {upgradeStep === 'tier2' && (
                  <Card className="border-2 border-primary bg-primary/5">
                    <CardHeader className="space-y-3">
                      {/* Back to Featured link - Better mobile positioning */}
                      {featuredSlotAvailable && (
                        <div className="flex justify-end -mb-2">
                          <Button
                            onClick={handleGoBackToTier3}
                            variant="ghost"
                            size="sm"
                            className="text-accent hover:text-accent/80 min-h-[44px] px-4 py-2"
                            data-testid="button-back-to-tier3"
                          >
                            ← Back to Featured
                          </Button>
                        </div>
                      )}
                      
                      {/* Title and description */}
                      <div className={featuredSlotAvailable ? "mt-0" : ""}>
                        <CardTitle className="text-xl text-dark-navy">{pricingData.tier2.name} Listing - {pricingData.tier2.price}</CardTitle>
                        <CardDescription className="mt-2">Unlock your full profile</CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-accent-lime/10 p-4 rounded-lg mb-6">
                        <h4 className="font-semibold text-dark-navy mb-2">🚀 Get More Interest from Your Community!</h4>
                        <p className="text-sm text-slate-custom mb-3">
                          Enhanced listings get <strong>5x more views</strong> and <strong>3x more engagement</strong> than free listings. 
                          Stand out to potential customers who are actively looking for new places to visit!
                        </p>
                      </div>

                      <ul className="space-y-3 text-sm text-slate-custom mb-6">
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Full story & description</strong> - Share your unique vision and connect with your audience
                          </div>
                        </li>
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Direct contact access</strong> - Phone, email, and social links for immediate customer connection
                          </div>
                        </li>
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Professional photo gallery</strong> - Showcase your space, products, and brand with custom visuals
                          </div>
                        </li>
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Priority search placement</strong> - Appear higher in search results and category pages
                          </div>
                        </li>
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Interactive location map</strong> - Help customers find you easily with embedded directions
                          </div>
                        </li>
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Enhanced badge</strong> - Stand out with an "Enhanced Listing" badge that builds trust
                          </div>
                        </li>
                        <li className="flex items-start">
                          <Check size={16} className="text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <strong>Monthly performance email</strong> - Get insights on views, clicks, and engagement stats
                          </div>
                        </li>
                      </ul>
                      
                      <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg mb-6">
                        <p className="text-sm text-blue-800">
                          <strong>💡 Success Story:</strong> Local businesses with enhanced listings report 40% more foot traffic and 
                          higher customer engagement in their first month on NextUpNearMe.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <Button
                          onClick={handleUpgradeToTier2}
                          size="lg"
                          className="w-full bg-primary hover:bg-primary/90"
                          data-testid="button-upgrade-tier2"
                        >
                          Unlock & List - {pricingData.tier2.price}
                        </Button>
                        <Button
                          onClick={handleDeclineTier2}
                          variant="outline"
                          size="lg"
                          className="w-full border-gray-300 text-gray-600 hover:bg-gray-50"
                          data-testid="button-decline-tier2"
                        >
                          No thanks, continue with free
                        </Button>
                      </div>
                      
                      {featuredSlotAvailable && (
                        <p className="text-xs text-gray-500 text-center mt-3">
                          <strong>Note:</strong> Business dashboard access is only available with {pricingData.tier3.name} listings ({pricingData.tier3.price})
                        </p>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Free Listing Option - Show after declining both upgrades */}
                {upgradeStep === 'free' && (
                  <Card className="border-2 border-green-500 bg-green-50">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-xl text-dark-navy">Continue with Free Listing</CardTitle>
                        <Button
                          onClick={() => setUpgradeStep('tier2')}
                          variant="ghost"
                          size="sm"
                          className="text-primary hover:text-primary/80"
                          data-testid="button-back-to-tier2"
                        >
                          ← Back to Enhanced
                        </Button>
                      </div>
                      <CardDescription>Basic listing with essential information</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-white border border-green-200 p-4 rounded-lg mb-6">
                        <h4 className="font-semibold text-green-800 mb-2">✅ What's Included in Free:</h4>
                        <ul className="text-sm text-green-700 space-y-1">
                          <li>• Business name and category</li>
                          <li>• Opening date and city location</li>
                          <li>• Basic visibility in search results</li>
                          <li>• Review and approval process</li>
                        </ul>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg mb-6">
                        <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Free Listing Limitations:</h4>
                        <ul className="text-sm text-yellow-700 space-y-1">
                          <li>• No contact information displayed</li>
                          <li>• No business description</li>
                          <li>• No photos or social media links</li>
                          <li>• Lower placement in search results</li>
                          <li>• No analytics or performance tracking</li>
                        </ul>
                      </div>

                      <div className="text-center mb-6">
                        <p className="text-sm text-slate-custom mb-4">
                          You can always upgrade later to unlock more features and better visibility.
                        </p>
                      </div>

                      <div className="space-y-3">
                        <Button
                          onClick={handlePostFreeListing}
                          size="lg"
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                          data-testid="button-post-free-listing"
                        >
                          📢 Post my Free Listing
                        </Button>
                        <p className="text-xs text-green-600 text-center">
                          Free listings are reviewed by our team before going live (usually within 24 hours)
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </section>

        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  // Tier 2 Payment Step
  if (currentStep === "tier2-payment") {
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        <Header />
        
        <section className="py-16">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="text-2xl text-dark-navy">Enhanced Listing Payment</CardTitle>
                <CardDescription>Unlock your full profile for {pricingData.tier2.price}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-lg font-semibold text-dark-navy">
                  Total: {pricingData.tier2.price}
                </div>
                
                <p className="text-slate-custom">
                  Your enhanced listing will be published immediately and will include:
                </p>

                <ul className="text-left space-y-2 text-sm">
                  <li>✓ Full description & contact information</li>
                  <li>✓ Website & social media links</li>
                  <li>✓ Custom photos & logo upload</li>
                  <li>✓ Interactive map integration</li>
                  <li>✓ Higher search ranking</li>
                  <li>✓ Monthly performance email with stats</li>
                </ul>
                
                <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                  <p className="text-xs text-yellow-800">
                    <strong>Business Dashboard Access:</strong> Only {pricingData.tier3.name} listings ({pricingData.tier3.price}) include login credentials and dashboard access for managing your listing and viewing analytics.
                  </p>
                </div>

                <Button
                  onClick={handleTier2Payment}
                  size="lg"
                  className="w-full bg-primary hover:bg-primary/90"
                  disabled={submitMutation.isPending}
                  data-testid="button-complete-payment"
                >
                  {submitMutation.isPending ? (
                    <>
                      <span className="sm:hidden">Processing...</span>
                      <span className="hidden sm:inline">Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">Pay {pricingData.tier2.price}</span>
                      <span className="hidden sm:inline">Complete Payment - {pricingData.tier2.price}</span>
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => setCurrentStep("preview")}
                  variant="ghost"
                  className="p-2"
                  data-testid="button-back-preview"
                >
                  <ArrowLeft size={20} />
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        <Footer />
        <ScrollToTop />
      </div>
    );
  }

  // Thank You Page (Tier 3 is offered here)
  if (currentStep === "thank-you") {
    const isBusinessListing = listingData.listingType === "business";
    
    return (
      <div className="min-h-screen bg-white text-slate-custom">
        <Header />
        
        <section className="py-16">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-center space-x-2">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    ✓
                  </div>
                  <span className="ml-2 text-sm font-medium text-green-600">Details</span>
                </div>
                <div className="w-8 h-0.5 bg-green-500"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    ✓
                  </div>
                  <span className="ml-2 text-sm font-medium text-green-600">Preview</span>
                </div>
                <div className="w-8 h-0.5 bg-green-500"></div>
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                    ✓
                  </div>
                  <span className="ml-2 text-sm font-medium text-green-600">List</span>
                </div>
              </div>
              <p className="text-sm text-slate-custom mt-2">Step 3 of 3 - Complete!</p>
            </div>

            {/* Success Message */}
            <div className="text-center mb-8">
              <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <Check className="w-10 h-10 text-green-600" />
              </div>
              <h1 className="text-4xl font-bold text-dark-navy mb-4" data-testid="thank-you-title">
                {listingData.tier === "free" ? "Listing Submitted!" : "Listing Live!"}
              </h1>
              <p className="text-xl text-slate-custom mb-6">
                {listingData.tier === "free" 
                  ? "Your listing will be reviewed and go live within 24 hours."
                  : "Your enhanced listing is now live and visible to customers!"
                }
              </p>
              {!cityLaunched && (
                <div className="mb-6">
                  <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                    Your listing will go live when {listingData.city} launches
                  </Badge>
                </div>
              )}
            </div>

            {/* Tier 3 Featured Offer (only show if business and slot available) */}
            {isBusinessListing && featuredSlotAvailable && (
              <Card className="border-2 border-accent bg-accent/5 mb-8">
                <CardHeader>
                  <div className="flex items-center justify-center mb-4">
                    <Crown className="w-8 h-8 text-accent mr-2" />
                    <CardTitle className="text-2xl text-dark-navy">Featured Spot Available!</CardTitle>
                  </div>
                  <CardDescription className="text-lg text-center">
                    Be THE ONLY featured business in your type in {listingData.city}. 
                    Claim {pricingData.tier3.name} spot for {pricingData.tier3.price}. Limited availability - only one per business type.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-4">
                      <div className="flex items-center mb-2">
                        <Lock className="w-5 h-5 text-blue-600 mr-2" />
                        <h4 className="font-semibold text-blue-800">Exclusive Business Dashboard Access</h4>
                      </div>
                      <p className="text-sm text-blue-700">
                        Only Featured businesses receive login credentials and access to a professional dashboard for managing listings and viewing analytics.
                      </p>
                    </div>
                    
                    <div className="text-left">
                      <h4 className="font-semibold text-dark-navy mb-3">Featured Benefits:</h4>
                      <ul className="text-sm text-slate-custom space-y-1">
                        <li>• <strong>Business dashboard login account</strong> - Manage your listing & view analytics</li>
                        <li>• <strong>Exclusive placement</strong> - Only one featured business per business type</li>
                        <li>• Top placement in your business type</li>
                        <li>• Featured badge & spotlight</li>
                        <li>• Homepage spotlight on opening day</li>
                        <li>• Newsletter feature inclusion</li>
                        <li>• Social media promotion</li>
                        <li>• Real-time engagement analytics</li>
                        <li>• 30-day featured period</li>
                      </ul>
                    </div>
                    <Button
                      onClick={handleUpgradeToTier3}
                      size="lg"
                      className="w-full bg-accent hover:bg-accent/90 text-dark-navy"
                      data-testid="button-upgrade-featured"
                    >
                      <span className="sm:hidden">{pricingData.tier3.name} {pricingData.tier3.price}</span>
                      <span className="hidden sm:inline">Claim {pricingData.tier3.name} Spot - {pricingData.tier3.price}</span>
                    </Button>
                    <p className="text-xs text-slate-custom text-center">
                      Exclusive slot will be held for 12 minutes during checkout. Only one featured business per business type.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Featured Waitlist (if slot not available) */}
            {isBusinessListing && !featuredSlotAvailable && (
              <Card className="border-2 border-gray-200 mb-8">
                <CardHeader>
                  <div className="flex items-center justify-center mb-4">
                    <AlertCircle className="w-8 h-8 text-gray-500 mr-2" />
                    <CardTitle className="text-xl text-dark-navy">Featured is Full</CardTitle>
                  </div>
                  <CardDescription className="text-center">
                    All Featured slots are currently full in your business type. 
                    Join the waitlist and we'll notify you when a spot opens.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full"
                    data-testid="button-join-waitlist"
                  >
                    <span className="sm:hidden">Join Waitlist</span>
                    <span className="hidden sm:inline">Join Featured Waitlist</span>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Navigation */}
            <div className="text-center">
              <Button
                onClick={() => setLocation('/')}
                variant="outline"
                className="p-2"
                data-testid="button-back-home-final"
              >
                <ArrowLeft size={20} />
              </Button>
            </div>
          </div>
        </section>

        <Footer />
        <ScrollToTop />

        {/* Duplicate Alert Dialog */}
        {duplicateData && (
          <DuplicateAlertDialog
            isOpen={showDuplicateDialog}
            onClose={() => setShowDuplicateDialog(false)}
            matches={duplicateData.matches}
            confidence={duplicateData.confidence}
            onAction={handleDuplicateAction}
            onContinueAnyway={handleContinueAnyway}
          />
        )}
      </div>
    );
  }

  // Default fallback - include dialog here too
  return (
    <div>
      {/* Duplicate Alert Dialog - Always available */}
      {duplicateData && (
        <DuplicateAlertDialog
          isOpen={showDuplicateDialog}
          onClose={() => setShowDuplicateDialog(false)}
          matches={duplicateData.matches}
          confidence={duplicateData.confidence}
          onAction={handleDuplicateAction}
          onContinueAnyway={handleContinueAnyway}
        />
      )}
    </div>
  );
}