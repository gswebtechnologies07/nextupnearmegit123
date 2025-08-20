import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Globe, 
  Building2, 
  Share2, 
  FileText, 
  Mail, 
  Info,
  Headphones,
  Edit,
  Trash2,
  Plus,
  Save,
  Database,
  ExternalLink,
  Phone,
  MapPin,
  AtSign
} from 'lucide-react';

interface StaticContent {
  [section: string]: {
    [key: string]: string;
  };
}

const SECTION_CONFIG = {
  company: {
    title: 'Company Information',
    icon: Building2,
    description: 'Business address, contact details, and company info',
    color: 'bg-blue-50 border-blue-200',
    fields: [
      { key: 'name', label: 'Company Name', icon: Building2, type: 'text' },
      { key: 'address_line_1', label: 'Address Line 1', icon: MapPin, type: 'text' },
      { key: 'address_line_2', label: 'Address Line 2', icon: MapPin, type: 'text' },
      { key: 'phone', label: 'Phone Number', icon: Phone, type: 'tel' },
      { key: 'email', label: 'Email Address', icon: AtSign, type: 'email' },
      { key: 'website', label: 'Website URL', icon: Globe, type: 'url' }
    ]
  },
  social: {
    title: 'Social Media Links',
    icon: Share2,
    description: 'Social media profiles and external links',
    color: 'bg-green-50 border-green-200',
    fields: [
      { key: 'facebook_url', label: 'Facebook URL', icon: ExternalLink, type: 'url' },
      { key: 'instagram_url', label: 'Instagram URL', icon: ExternalLink, type: 'url' },
      { key: 'youtube_url', label: 'YouTube URL', icon: ExternalLink, type: 'url' },
      { key: 'twitter_url', label: 'Twitter/X URL', icon: ExternalLink, type: 'url' },
      { key: 'linkedin_url', label: 'LinkedIn URL', icon: ExternalLink, type: 'url' }
    ]
  },
  legal: {
    title: 'Legal & Policy Pages',
    icon: FileText,
    description: 'Legal documents and policy page links',
    color: 'bg-purple-50 border-purple-200',
    fields: [
      { key: 'privacy_policy_url', label: 'Privacy Policy URL', icon: FileText, type: 'url' },
      { key: 'terms_of_service_url', label: 'Terms of Service URL', icon: FileText, type: 'url' },
      { key: 'cookie_policy_url', label: 'Cookie Policy URL', icon: FileText, type: 'url' },
      { key: 'contact_us_url', label: 'Contact Us URL', icon: FileText, type: 'url' }
    ]
  },
  newsletter: {
    title: 'Newsletter Settings',
    icon: Mail,
    description: 'Email signup form content and messaging',
    color: 'bg-orange-50 border-orange-200',
    fields: [
      { key: 'title', label: 'Newsletter Title', icon: Mail, type: 'text' },
      { key: 'subtitle', label: 'Newsletter Subtitle', icon: Mail, type: 'textarea' },
      { key: 'button_text', label: 'Subscribe Button Text', icon: Mail, type: 'text' },
      { key: 'placeholder_text', label: 'Email Placeholder Text', icon: Mail, type: 'text' }
    ]
  },
  about: {
    title: 'About & Mission',
    icon: Info,
    description: 'Company mission, taglines, and descriptions',
    color: 'bg-teal-50 border-teal-200',
    fields: [
      { key: 'tagline', label: 'Company Tagline', icon: Info, type: 'text' },
      { key: 'description', label: 'Company Description', icon: Info, type: 'textarea' }
    ]
  },
  support: {
    title: 'Support & Help',
    icon: Headphones,
    description: 'Support links and contact information',
    color: 'bg-red-50 border-red-200',
    fields: [
      { key: 'help_center_url', label: 'Help Center URL', icon: Headphones, type: 'url' },
      { key: 'contact_email', label: 'Support Email', icon: AtSign, type: 'email' },
      { key: 'business_support_email', label: 'Business Support Email', icon: AtSign, type: 'email' }
    ]
  }
};

export default function StaticContentManagement() {
  const [editingItem, setEditingItem] = useState<{ section: string; key: string; value: string } | null>(null);
  const [activeSection, setActiveSection] = useState('company');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: staticContent, isLoading } = useQuery({
    queryKey: ['/api/static-content'],
  });

  const updateContentMutation = useMutation({
    mutationFn: async (data: { section: string; key: string; value: string; displayOrder?: number }) => {
      const token = localStorage.getItem('admin_token');
      const response = await apiRequest('POST', '/api/admin/static-content', data, {
        'Authorization': `Bearer ${token}`
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/static-content'] });
      setEditingItem(null);
      toast({
        title: 'Content Updated',
        description: 'Static content has been successfully updated.',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update content',
        variant: 'destructive',
      });
    },
  });

  const seedContentMutation = useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('admin_token');
      const response = await fetch('/api/admin/seed-static-content', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || 'Failed to seed content');
      }
      return result;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/static-content'] });
      toast({
        title: 'Content Seeded',
        description: `Successfully added ${data.totalItems} default content items.`,
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Seeding Failed',
        description: error.message || 'Failed to seed default content',
        variant: 'destructive',
      });
    },
  });

  const handleSave = (section: string, key: string, value: string) => {
    updateContentMutation.mutate({
      section,
      key,
      value,
      displayOrder: SECTION_CONFIG[section]?.fields.findIndex(f => f.key === key) || 0
    });
  };

  const renderField = (section: string, field: any, currentValue?: string) => {
    const isEditing = editingItem?.section === section && editingItem?.key === field.key;
    const FieldIcon = field.icon;
    
    return (
      <div key={field.key} className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium flex items-center gap-2">
            <FieldIcon className="h-4 w-4 text-gray-500" />
            {field.label}
          </Label>
          {!isEditing && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setEditingItem({ section, key: field.key, value: currentValue || '' })}
              data-testid={`edit-${section}-${field.key}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
          )}
        </div>
        
        {isEditing ? (
          <div className="space-y-2">
            {field.type === 'textarea' ? (
              <Textarea
                value={editingItem.value}
                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                className="min-h-[80px]"
                data-testid={`textarea-${section}-${field.key}`}
              />
            ) : (
              <Input
                type={field.type || 'text'}
                value={editingItem.value}
                onChange={(e) => setEditingItem({ ...editingItem, value: e.target.value })}
                data-testid={`input-${section}-${field.key}`}
              />
            )}
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => handleSave(section, field.key, editingItem.value)}
                disabled={updateContentMutation.isPending}
                data-testid={`save-${section}-${field.key}`}
              >
                <Save className="h-4 w-4 mr-1" />
                {updateContentMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingItem(null)}
                data-testid={`cancel-${section}-${field.key}`}
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-3 bg-gray-50 rounded-lg border min-h-[40px] flex items-center">
            <span className="text-sm text-gray-700" data-testid={`value-${section}-${field.key}`}>
              {currentValue || <span className="text-gray-400 italic">Not set</span>}
            </span>
          </div>
        )}
      </div>
    );
  };

  if (isLoading) {
    return <div>Loading static content...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Static Content Management</h2>
          <p className="text-gray-600 mt-1">Manage footer content, social links, and site-wide information</p>
        </div>
        <Button
          onClick={() => seedContentMutation.mutate()}
          disabled={seedContentMutation.isPending}
          className="bg-teal-600 hover:bg-teal-700"
          data-testid="seed-static-content-btn"
        >
          <Database className="h-4 w-4 mr-2" />
          {seedContentMutation.isPending ? 'Seeding...' : 'Seed Default Content'}
        </Button>
      </div>

      <Tabs value={activeSection} onValueChange={setActiveSection}>
        <TabsList className="grid w-full grid-cols-6">
          {Object.entries(SECTION_CONFIG).map(([key, config]) => {
            const IconComponent = config.icon;
            return (
              <TabsTrigger key={key} value={key} className="flex items-center gap-2" data-testid={`tab-${key}`}>
                <IconComponent className="w-4 h-4" />
                <span className="hidden sm:inline">{config.title}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {Object.entries(SECTION_CONFIG).map(([sectionKey, sectionConfig]) => (
          <TabsContent key={sectionKey} value={sectionKey}>
            <Card className={sectionConfig.color}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <sectionConfig.icon className="h-5 w-5" />
                  {sectionConfig.title}
                </CardTitle>
                <CardDescription>{sectionConfig.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {sectionConfig.fields.map((field) =>
                  renderField(sectionKey, field, staticContent?.[sectionKey]?.[field.key])
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {staticContent && (
        <Card>
          <CardHeader>
            <CardTitle>Current Content Summary</CardTitle>
            <CardDescription>Overview of all configured static content</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(staticContent).map(([section, content]) => (
                <div key={section} className="p-3 border rounded-lg">
                  <div className="font-semibold text-sm mb-2 capitalize">{section}</div>
                  <div className="text-xs text-gray-600">
                    {Object.keys(content).length} item{Object.keys(content).length !== 1 ? 's' : ''}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}