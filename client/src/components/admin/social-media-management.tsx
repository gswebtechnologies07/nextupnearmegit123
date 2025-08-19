import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Facebook, Instagram, Twitter, Linkedin, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";

const socialMediaUpdateSchema = z.object({
  businessId: z.string().min(1),
  socialMedia: z.object({
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    twitter: z.string().optional(),
    linkedin: z.string().optional(),
  }),
  forceVisible: z.boolean().default(false), // Admin override for visibility
});

type SocialMediaUpdateData = z.infer<typeof socialMediaUpdateSchema>;

interface BusinessSocialMedia {
  id: string;
  name: string;
  tier: string;
  city: string;
  category: string;
  status: string;
  socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  socialMediaVisible: boolean;
}

const SOCIAL_ICONS = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  linkedin: Linkedin
};

export default function SocialMediaManagement() {
  const [selectedTier, setSelectedTier] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessSocialMedia | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: businesses = [], isLoading } = useQuery({
    queryKey: ['/api/admin/social-media', selectedTier, searchTerm],
    queryFn: () => apiRequest('GET', `/api/admin/social-media?tier=${selectedTier}&search=${searchTerm}`).then(r => r.json())
  });

  const { data: socialStats = {} } = useQuery({
    queryKey: ['/api/admin/social-stats'],
    queryFn: () => apiRequest('GET', '/api/admin/social-stats').then(r => r.json())
  });

  const form = useForm<SocialMediaUpdateData>({
    resolver: zodResolver(socialMediaUpdateSchema),
    defaultValues: {
      businessId: "",
      socialMedia: {
        facebook: "",
        instagram: "",
        twitter: "",
        linkedin: "",
      },
      forceVisible: false,
    },
  });

  const socialUpdateMutation = useMutation({
    mutationFn: (data: SocialMediaUpdateData) =>
      apiRequest('POST', '/api/admin/update-social-media', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/social-media'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/social-stats'] });
      setSelectedBusiness(null);
      form.reset();
      toast({
        title: "Social Media Updated",
        description: "Business social media has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update social media information.",
        variant: "destructive",
      });
    },
  });

  const visibilityToggleMutation = useMutation({
    mutationFn: (data: { businessId: string, visible: boolean }) =>
      apiRequest('POST', '/api/admin/toggle-social-visibility', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/social-media'] });
      toast({
        title: "Visibility Updated",
        description: "Social media visibility has been updated.",
      });
    },
  });

  const handleSocialUpdate = (data: SocialMediaUpdateData) => {
    socialUpdateMutation.mutate(data);
  };

  const openSocialDialog = (business: BusinessSocialMedia) => {
    setSelectedBusiness(business);
    form.setValue("businessId", business.id);
    form.setValue("socialMedia", business.socialMedia);
    form.setValue("forceVisible", business.socialMediaVisible && business.tier === 'free');
  };

  const toggleVisibility = (businessId: string, currentVisibility: boolean) => {
    visibilityToggleMutation.mutate({ 
      businessId, 
      visible: !currentVisibility 
    });
  };

  const getSocialMediaCount = (socialMedia: any) => {
    if (!socialMedia) return 0;
    return Object.values(socialMedia).filter(value => value && typeof value === 'string' && value.trim() !== '').length;
  };

  const isSocialMediaVisible = (business: BusinessSocialMedia) => {
    return business.tier !== 'free' || business.socialMediaVisible;
  };

  return (
    <div className="space-y-6">
      {/* Social Media Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{socialStats.totalWithSocial || 0}</div>
            <p className="text-sm text-gray-600">With Social Media</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{socialStats.visibleSocial || 0}</div>
            <p className="text-sm text-gray-600">Publicly Visible</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{socialStats.hiddenSocial || 0}</div>
            <p className="text-sm text-gray-600">Hidden (Free Tier)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{socialStats.needsUpdate || 0}</div>
            <p className="text-sm text-gray-600">Incomplete Profiles</p>
          </CardContent>
        </Card>
      </div>

      {/* Management Interface */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media Management</CardTitle>
          <CardDescription>Manage business social media profiles and visibility</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Select value={selectedTier} onValueChange={setSelectedTier}>
              <SelectTrigger className="w-full sm:w-48" data-testid="select-tier-filter">
                <SelectValue placeholder="Filter by tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="free">Free Tier</SelectItem>
                <SelectItem value="tier2">Enhanced ($9.99)</SelectItem>
                <SelectItem value="tier3">Featured ($29.99)</SelectItem>
              </SelectContent>
            </Select>
            
            <Input
              placeholder="Search businesses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
              data-testid="input-search-social"
            />
          </div>

          {/* Business List */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="text-center py-8">Loading businesses...</div>
            ) : businesses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No businesses found</div>
            ) : (
              businesses.map((business: BusinessSocialMedia) => {
                const socialCount = getSocialMediaCount(business.socialMedia);
                const isVisible = isSocialMediaVisible(business);
                
                return (
                  <Card key={business.id} className="border-l-4 border-l-green-500">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-lg">{business.name}</h3>
                            <Badge variant={business.tier === 'free' ? 'secondary' : business.tier === 'tier2' ? 'default' : 'destructive'}>
                              {business.tier === 'free' ? 'Free' : business.tier === 'tier2' ? 'Enhanced' : 'Featured'}
                            </Badge>
                            {isVisible ? (
                              <Badge className="bg-green-100 text-green-800">
                                <Eye size={12} className="mr-1" />
                                Visible
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-800">
                                <EyeOff size={12} className="mr-1" />
                                Hidden
                              </Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                            <div>
                              <span className="font-medium">City:</span> {business.city}
                            </div>
                            <div>
                              <span className="font-medium">Category:</span> {business.category}
                            </div>
                            <div>
                              <span className="font-medium">Social Profiles:</span> {socialCount}/4
                            </div>
                          </div>

                          {/* Social Media Icons */}
                          <div className="flex space-x-3">
                            {Object.entries(SOCIAL_ICONS).map(([platform, IconComponent]) => {
                              const hasProfile = business.socialMedia?.[platform as keyof typeof business.socialMedia];
                              return (
                                <div key={platform} className="flex items-center space-x-1">
                                  <IconComponent 
                                    size={16} 
                                    className={hasProfile ? "text-green-600" : "text-gray-300"} 
                                  />
                                  {hasProfile ? (
                                    <CheckCircle size={12} className="text-green-600" />
                                  ) : (
                                    <XCircle size={12} className="text-gray-300" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          {business.tier === 'free' && (
                            <Button
                              onClick={() => toggleVisibility(business.id, isVisible)}
                              variant="outline"
                              size="sm"
                              disabled={visibilityToggleMutation.isPending}
                              data-testid={`button-toggle-visibility-${business.id}`}
                            >
                              {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                            </Button>
                          )}
                          <Button
                            onClick={() => openSocialDialog(business)}
                            variant="outline"
                            size="sm"
                            data-testid={`button-edit-social-${business.id}`}
                          >
                            Edit
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Social Media Edit Dialog */}
      <Dialog open={!!selectedBusiness} onOpenChange={() => setSelectedBusiness(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Social Media</DialogTitle>
            <DialogDescription>
              Update social media profiles for {selectedBusiness?.name}
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSocialUpdate)} className="space-y-4">
              <FormField
                control={form.control}
                name="socialMedia.facebook"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Facebook size={16} />
                      <span>Facebook</span>
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Facebook page name" 
                        {...field} 
                        data-testid="input-facebook"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="socialMedia.instagram"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Instagram size={16} />
                      <span>Instagram</span>
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Instagram handle" 
                        {...field} 
                        data-testid="input-instagram"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="socialMedia.twitter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Twitter size={16} />
                      <span>Twitter/X</span>
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Twitter handle" 
                        {...field} 
                        data-testid="input-twitter"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="socialMedia.linkedin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Linkedin size={16} />
                      <span>LinkedIn</span>
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="LinkedIn company name" 
                        {...field} 
                        data-testid="input-linkedin"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedBusiness?.tier === 'free' && (
                <FormField
                  control={form.control}
                  name="forceVisible"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                      <div className="space-y-0.5">
                        <FormLabel>Override Visibility</FormLabel>
                        <p className="text-sm text-gray-600">
                          Make social media visible for free tier business
                        </p>
                      </div>
                      <FormControl>
                        <input 
                          type="checkbox" 
                          checked={field.value}
                          onChange={field.onChange}
                          data-testid="checkbox-force-visible"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setSelectedBusiness(null)}
                  data-testid="button-cancel-social-update"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={socialUpdateMutation.isPending}
                  data-testid="button-save-social-media"
                >
                  {socialUpdateMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}