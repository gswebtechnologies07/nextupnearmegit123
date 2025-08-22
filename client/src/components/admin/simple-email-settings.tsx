import { useState, useEffect } from 'react';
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
import {
  Mail,
  Save,
  Edit3,
  X,
  MessageSquare,
} from 'lucide-react';

const emailSettingsSchema = z.object({
  fromEmail: z.string().email('Please enter a valid email address'),
  inboundEmail: z.string().email('Please enter a valid email address'),
});

type EmailSettingsForm = z.infer<typeof emailSettingsSchema>;

interface EmailSettings {
  id: string;
  fromEmail: string;
  inboundEmail: string;
  updatedAt: string;
}

export default function SimpleEmailSettings() {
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
      fromEmail: 'hello@nextupnearme.com',
      inboundEmail: 'contact@nextupnearme.com',
    },
  });

  // Update form when data loads
  useEffect(() => {
    if (emailSettings) {
      form.reset({
        fromEmail: emailSettings.fromEmail,
        inboundEmail: emailSettings.inboundEmail,
      });
    }
  }, [emailSettings, form]);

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
    onError: () => {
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
        fromEmail: emailSettings.fromEmail,
        inboundEmail: emailSettings.inboundEmail,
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
              Email Settings
            </CardTitle>
            <CardDescription>
              Configure your outbound and inbound email addresses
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="fromEmail" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Outbound Email Address
            </Label>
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
              All system emails will be sent from this address
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="inboundEmail" className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Inbound Email Address
            </Label>
            <Input
              id="inboundEmail"
              {...form.register('inboundEmail')}
              disabled={!isEditing}
              placeholder="contact@nextupnearme.com"
              data-testid="input-inbound-email"
            />
            {form.formState.errors.inboundEmail && (
              <p className="text-sm text-red-600">{form.formState.errors.inboundEmail.message}</p>
            )}
            <p className="text-xs text-gray-500">
              All external emails and inquiries will go to this address
            </p>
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
            <div className="text-sm text-gray-600">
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