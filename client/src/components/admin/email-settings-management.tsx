import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Mail,
  Settings,
  Save,
  Edit3,
  X,
  CheckCircle,
  Users,
  MessageSquare,
  Briefcase,
  Phone,
} from 'lucide-react';

const emailSettingsSchema = z.object({
  contactEmail: z.string().email('Please enter a valid email address'),
  advertisingEmail: z.string().email('Please enter a valid email address'),
  supportEmail: z.string().email('Please enter a valid email address'),
  businessInquiriesEmail: z.string().email('Please enter a valid email address'),
  fromEmail: z.string().email('Please enter a valid email address'),
  fromName: z.string().min(1, 'From name is required'),
});

type EmailSettingsForm = z.infer<typeof emailSettingsSchema>;

interface EmailSettings {
  id: string;
  contactEmail: string;
  advertisingEmail: string;
  supportEmail: string;
  businessInquiriesEmail: string;
  fromEmail: string;
  fromName: string;
  updatedAt: string;
}

export default function EmailSettingsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  // Fetch current email settings
  const { data: emailSettings, isLoading } = useQuery<EmailSettings>({
    queryKey: ['/api/admin/email-settings'],
  });

  const form = useForm<EmailSettingsForm>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      contactEmail: emailSettings?.contactEmail || 'contact@nextupnearme.com',
      advertisingEmail: emailSettings?.advertisingEmail || 'advertising@nextupnearme.com',
      supportEmail: emailSettings?.supportEmail || 'support@nextupnearme.com',
      businessInquiriesEmail: emailSettings?.businessInquiriesEmail || 'business@nextupnearme.com',
      fromEmail: emailSettings?.fromEmail || 'hello@nextupnearme.com',
      fromName: emailSettings?.fromName || 'NextUpNearMe',
    },
  });

  // Update form when data loads
  if (emailSettings && !isEditing) {
    form.reset({
      contactEmail: emailSettings.contactEmail,
      advertisingEmail: emailSettings.advertisingEmail,
      supportEmail: emailSettings.supportEmail,
      businessInquiriesEmail: emailSettings.businessInquiriesEmail,
      fromEmail: emailSettings.fromEmail,
      fromName: emailSettings.fromName,
    });
  }

  const updateMutation = useMutation({
    mutationFn: async (data: EmailSettingsForm) => {
      return apiRequest('PUT', '/api/admin/email-settings', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/email-settings'] });
      setIsEditing(false);
      toast({
        title: "Email Settings Updated",
        description: "Email addresses have been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update email settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    form.handleSubmit((data) => {
      updateMutation.mutate(data);
    })();
  };

  const handleCancel = () => {
    if (emailSettings) {
      form.reset({
        contactEmail: emailSettings.contactEmail,
        advertisingEmail: emailSettings.advertisingEmail,
        supportEmail: emailSettings.supportEmail,
        businessInquiriesEmail: emailSettings.businessInquiriesEmail,
        fromEmail: emailSettings.fromEmail,
        fromName: emailSettings.fromName,
      });
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Email Settings
          </CardTitle>
          <CardDescription>
            Loading email configuration...
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Email Settings Management
            </CardTitle>
            <CardDescription>
              Configure email addresses for different types of communications
            </CardDescription>
          </div>
          {!isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              data-testid="edit-email-settings"
            >
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Settings
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Contact & Support Emails */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            Customer Communications
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactEmail" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Contact Email
              </Label>
              <Input
                id="contactEmail"
                {...form.register('contactEmail')}
                disabled={!isEditing}
                placeholder="contact@nextupnearme.com"
                data-testid="input-contact-email"
              />
              {form.formState.errors.contactEmail && (
                <p className="text-sm text-red-600">{form.formState.errors.contactEmail.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="supportEmail" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Support Email
              </Label>
              <Input
                id="supportEmail"
                {...form.register('supportEmail')}
                disabled={!isEditing}
                placeholder="support@nextupnearme.com"
                data-testid="input-support-email"
              />
              {form.formState.errors.supportEmail && (
                <p className="text-sm text-red-600">{form.formState.errors.supportEmail.message}</p>
              )}
            </div>
          </div>
        </div>

        <Separator />

        {/* Business Communications */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Business Communications
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="advertisingEmail" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Advertising Email
              </Label>
              <Input
                id="advertisingEmail"
                {...form.register('advertisingEmail')}
                disabled={!isEditing}
                placeholder="advertising@nextupnearme.com"
                data-testid="input-advertising-email"
              />
              {form.formState.errors.advertisingEmail && (
                <p className="text-sm text-red-600">{form.formState.errors.advertisingEmail.message}</p>
              )}
              <p className="text-xs text-gray-500">
                Used for advertising inquiries and partnership requests
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessInquiriesEmail" className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Business Inquiries
              </Label>
              <Input
                id="businessInquiriesEmail"
                {...form.register('businessInquiriesEmail')}
                disabled={!isEditing}
                placeholder="business@nextupnearme.com"
                data-testid="input-business-email"
              />
              {form.formState.errors.businessInquiriesEmail && (
                <p className="text-sm text-red-600">{form.formState.errors.businessInquiriesEmail.message}</p>
              )}
              <p className="text-xs text-gray-500">
                Used for business listing inquiries
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Outbound Email Configuration */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Outbound Email Configuration
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fromEmail">From Email Address</Label>
              <Input
                id="fromEmail"
                {...form.register('fromEmail')}
                disabled={!isEditing}
                placeholder="hello@nextupnearme.com"
                data-testid="input-from-email"
              />
              {form.formState.errors.fromEmail && (
                <p className="text-sm text-red-600">{form.formState.errors.fromEmail.message}</p>
              )}
              <p className="text-xs text-gray-500">
                Default sender email for all outbound emails
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fromName">From Name</Label>
              <Input
                id="fromName"
                {...form.register('fromName')}
                disabled={!isEditing}
                placeholder="NextUpNearMe"
                data-testid="input-from-name"
              />
              {form.formState.errors.fromName && (
                <p className="text-sm text-red-600">{form.formState.errors.fromName.message}</p>
              )}
              <p className="text-xs text-gray-500">
                Display name for all outbound emails
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {isEditing && (
          <div className="flex items-center gap-3 pt-4">
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              data-testid="save-email-settings"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={updateMutation.isPending}
              data-testid="cancel-email-settings"
            >
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        )}

        {/* Current Configuration Display */}
        {!isEditing && emailSettings && (
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Current Configuration
            </div>
            <div className="text-xs text-gray-500">
              Last updated: {new Date(emailSettings.updatedAt).toLocaleDateString()}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}