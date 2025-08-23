import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Mail,
  MailOpen,
  Reply,
  Clock,
  User,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';

interface InboundEmail {
  id: string;
  messageId: string;
  fromEmail: string;
  fromName?: string;
  toEmail: string;
  subject: string;
  textContent?: string;
  htmlContent?: string;
  attachments: string[];
  isRead: boolean;
  isReplied: boolean;
  priority: string;
  tags: string[];
  receivedAt: string;
  readAt?: string;
  repliedAt?: string;
}

interface EmailStats {
  total: number;
  unread: number;
  replied: number;
}

export default function InboxManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedEmail, setSelectedEmail] = useState<InboundEmail | null>(null);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  // Fetch email settings to get business email
  const { data: emailSettings } = useQuery({
    queryKey: ['/api/admin/email-settings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/email-settings');
      return response.json();
    }
  });

  // Fetch inbox emails
  const { data: inboxData, isLoading, refetch } = useQuery<{ emails: InboundEmail[]; stats: EmailStats }>({
    queryKey: ['/api/admin/inbound-emails', showUnreadOnly],
    queryFn: async () => {
      const response = await apiRequest(
        'GET', 
        `/api/admin/inbound-emails?${showUnreadOnly ? 'isRead=false&' : ''}limit=50`
      );
      return response.json();
    },
    refetchOnWindowFocus: false,
    refetchInterval: false,
    staleTime: 60000,
    gcTime: 300000,
    retry: false
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (emailId: string) => {
      return apiRequest('PUT', `/api/admin/inbound-emails/${emailId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inbound-emails'] });
      toast({
        title: "Email Marked as Read",
        description: "The email has been marked as read.",
      });
    },
  });

  const markAsRepliedMutation = useMutation({
    mutationFn: async (emailId: string) => {
      return apiRequest('PUT', `/api/admin/inbound-emails/${emailId}/replied`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/inbound-emails'] });
      toast({
        title: "Email Marked as Replied",
        description: "The email has been marked as replied.",
      });
    },
  });

  const handleEmailClick = (email: InboundEmail) => {
    setSelectedEmail(email);
    if (!email.isRead) {
      markAsReadMutation.mutate(email.id);
    }
  };

  const handleReplyViaEmail = (email: InboundEmail) => {
    // Use support email for replies (more appropriate for customer service)
    const supportEmail = emailSettings?.inboundEmail || 'support@nextupnearme.com';
    
    // Create Gmail compose URL (note: Gmail doesn't support 'from' parameter)
    const subject = `Re: ${email.subject}`;
    const body = `Hi ${email.fromEmail.split('@')[0]},

Thank you for contacting NextUpNearMe. We received your message and will get back to you shortly.

Best regards,
NextUpNearMe Support Team

--- Original Message ---
From: ${email.fromEmail}
Subject: ${email.subject}
Date: ${new Date(email.receivedAt).toLocaleString()}

${email.textContent || ''}`;
    
    // Gmail compose URL (removed unsupported 'from' parameter)
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email.fromEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    window.open(gmailUrl, '_blank');
    
    // Mark as replied
    markAsRepliedMutation.mutate(email.id);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Inbox Management
          </CardTitle>
          <CardDescription>Loading inbox...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const emails = inboxData?.emails || [];
  const stats = inboxData?.stats || { total: 0, unread: 0, replied: 0 };

  return (
    <div className="space-y-6">
      {/* Inbox Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Inbox Management
              </CardTitle>
              <CardDescription>
                Manage incoming emails from your contact forms and inquiries
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await queryClient.invalidateQueries({ queryKey: ['/api/admin/inbound-emails'] });
                  refetch();
                }}
                data-testid="refresh-inbox"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div className="space-y-2">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total Emails</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-blue-600">{stats.unread}</div>
              <div className="text-sm text-muted-foreground">Unread</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-green-600">{stats.replied}</div>
              <div className="text-sm text-muted-foreground">Replied</div>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-600">{stats.total - stats.unread}</div>
              <div className="text-sm text-muted-foreground">Read</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Email List and Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Email List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Email List</CardTitle>
              <Button
                variant={showUnreadOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowUnreadOnly(!showUnreadOnly)}
                data-testid="filter-unread"
              >
                {showUnreadOnly ? "Show All" : "Unread Only"}
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <div className="max-h-96 overflow-y-auto">
              {emails.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No emails to display</p>
                  <p className="text-sm">
                    {showUnreadOnly ? "No unread emails" : "Your inbox is empty"}
                  </p>
                </div>
              ) : (
                emails.map((email) => (
                  <div
                    key={email.id}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                      selectedEmail?.id === email.id ? 'bg-blue-50' : ''
                    } ${!email.isRead ? 'border-l-4 border-l-blue-500' : ''}`}
                    onClick={() => handleEmailClick(email)}
                    data-testid={`email-item-${email.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {email.isRead ? (
                            <MailOpen className="w-4 h-4 text-gray-400" />
                          ) : (
                            <Mail className="w-4 h-4 text-blue-500" />
                          )}
                          <span className="font-medium truncate">
                            {email.fromName || email.fromEmail}
                          </span>
                          {email.isReplied && (
                            <Badge variant="secondary" className="text-xs">
                              <Reply className="w-3 h-3 mr-1" />
                              Replied
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm font-medium truncate mb-1">
                          {email.subject}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {email.textContent?.substring(0, 100) || '(No content)'}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground ml-2">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {new Date(email.receivedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Email Detail View */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Email Details</CardTitle>
          </CardHeader>
          
          <CardContent>
            {selectedEmail ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span className="font-medium">From:</span>
                    <span>{selectedEmail.fromName || selectedEmail.fromEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    <span className="font-medium">To:</span>
                    <span>{selectedEmail.toEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span className="font-medium">Received:</span>
                    <span>{new Date(selectedEmail.receivedAt).toLocaleString()}</span>
                  </div>
                </div>

                <Separator />

                <div>
                  <h4 className="font-medium mb-2">Subject:</h4>
                  <p className="text-sm bg-gray-50 p-2 rounded">{selectedEmail.subject}</p>
                </div>

                <div>
                  <h4 className="font-medium mb-2">Message:</h4>
                  <div className="text-sm bg-gray-50 p-3 rounded max-h-64 overflow-y-auto">
                    {selectedEmail.htmlContent ? (
                      <div dangerouslySetInnerHTML={{ __html: selectedEmail.htmlContent }} />
                    ) : (
                      <pre className="whitespace-pre-wrap">{selectedEmail.textContent || '(No content)'}</pre>
                    )}
                  </div>
                </div>

                {selectedEmail.attachments && selectedEmail.attachments.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Attachments:</h4>
                    <div className="space-y-1">
                      {selectedEmail.attachments.map((attachment, index) => (
                        <div key={index} className="text-sm text-blue-600">
                          📎 {attachment}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Separator />

                <div className="flex gap-2">
                  <Button
                    onClick={() => handleReplyViaEmail(selectedEmail)}
                    className="flex-1"
                    data-testid="reply-email"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Reply via {emailSettings?.inboundEmail || 'support@nextupnearme.com'}
                  </Button>
                  {!selectedEmail.isReplied && (
                    <Button
                      variant="outline"
                      onClick={() => markAsRepliedMutation.mutate(selectedEmail.id)}
                      data-testid="mark-replied"
                    >
                      <Reply className="w-4 h-4 mr-2" />
                      Mark as Replied
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Select an email to view details</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Setup Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            SendGrid Inbound Setup Required
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            To receive emails in this inbox, you need to configure SendGrid's Inbound Parse feature:
          </p>
          <ol className="text-sm space-y-2 list-decimal list-inside">
            <li>Log into your SendGrid dashboard</li>
            <li>Go to Settings → Inbound Parse</li>
            <li>Add a new hostname: <code className="bg-gray-100 px-1 rounded">contact.nextupnearme.com</code></li>
            <li>Set webhook URL to: <code className="bg-gray-100 px-1 rounded">https://your-domain.com/api/sendgrid/inbound</code></li>
            <li>Enable the "Post the raw, full MIME message" option</li>
          </ol>
          <p className="text-xs text-amber-600">
            Note: You'll also need to set up MX records in your DNS to point to SendGrid's servers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}