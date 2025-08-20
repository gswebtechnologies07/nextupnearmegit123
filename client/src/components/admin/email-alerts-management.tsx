import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Mail, 
  Bell, 
  Settings,
  Plus, 
  Edit, 
  Trash2, 
  Send,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity,
  Eye,
  Users,
  BarChart3
} from "lucide-react";

interface EmailLog {
  id: string;
  emailType: string;
  recipientEmail: string;
  recipientName?: string;
  subject: string;
  status: 'pending' | 'sent' | 'failed' | 'bounced' | 'opened' | 'clicked';
  businessId?: string;
  sentAt?: string;
  openedAt?: string;
  clickedAt?: string;
  errorMessage?: string;
  templateUsed?: string;
  createdAt: string;
}

interface AlertConfig {
  id: string;
  alertType: string;
  isEnabled: boolean;
  adminEmails: string[];
  emailTemplate?: string;
  slackWebhookUrl?: string;
  cooldownMinutes: number;
  lastTriggeredAt?: string;
  triggerCount: number;
  isActive: boolean;
  createdAt: string;
}

interface EmailTemplate {
  id: string;
  templateKey: string;
  templateName: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  variables: string[];
  category: string;
  isActive: boolean;
  lastUsedAt?: string;
  usageCount: number;
  createdAt: string;
  createdBy?: string;
}

export default function EmailAlertsManagement() {
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [isAlertDialogOpen, setIsAlertDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [selectedAlert, setSelectedAlert] = useState<AlertConfig | null>(null);
  const [newTemplate, setNewTemplate] = useState({
    templateName: '',
    templateKey: '',
    subject: '',
    htmlContent: '',
    textContent: '',
    category: 'business',
    variables: [] as string[]
  });
  const [newAlert, setNewAlert] = useState({
    alertType: '',
    adminEmails: [] as string[],
    cooldownMinutes: 0,
    emailTemplate: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch email logs
  const { data: emailLogs = [], isLoading: isEmailLogsLoading } = useQuery<EmailLog[]>({
    queryKey: ['/api/admin/email-logs'],
  });

  // Fetch alert configurations
  const { data: alertConfigs = [], isLoading: isAlertConfigsLoading } = useQuery<AlertConfig[]>({
    queryKey: ['/api/admin/alert-configs'],
  });

  // Fetch email templates
  const { data: emailTemplates = [], isLoading: isEmailTemplatesLoading } = useQuery<EmailTemplate[]>({
    queryKey: ['/api/admin/email-templates'],
  });

  // Create email template mutation
  const createTemplateMutation = useMutation({
    mutationFn: async (templateData: typeof newTemplate) => {
      return apiRequest('POST', '/api/admin/email-templates', templateData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/email-templates'] });
      setIsTemplateDialogOpen(false);
      setNewTemplate({
        templateName: '',
        templateKey: '',
        subject: '',
        htmlContent: '',
        textContent: '',
        category: 'business',
        variables: []
      });
      toast({
        title: "Template Created",
        description: "Email template has been created successfully.",
      });
    }
  });

  // Update alert configuration mutation
  const updateAlertMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: Partial<AlertConfig> }) => {
      return apiRequest('PUT', `/api/admin/alert-configs/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/alert-configs'] });
      toast({
        title: "Alert Updated",
        description: "Alert configuration has been updated.",
      });
    }
  });

  // Send test email mutation
  const sendTestEmailMutation = useMutation({
    mutationFn: async ({ templateId, recipientEmail }: { templateId: string, recipientEmail: string }) => {
      return apiRequest('POST', '/api/admin/send-test-email', { templateId, recipientEmail });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/email-logs'] });
      toast({
        title: "Test Email Sent",
        description: "Test email has been queued for delivery.",
      });
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'opened': return <Eye className="h-4 w-4 text-blue-600" />;
      case 'clicked': return <Activity className="h-4 w-4 text-purple-600" />;
      case 'bounced': return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      sent: 'default',
      failed: 'destructive',
      pending: 'secondary',
      opened: 'default',
      clicked: 'default',
      bounced: 'outline'
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'} className="flex items-center gap-1">
        {getStatusIcon(status)}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  return (
    <div className="space-y-6" data-testid="email-alerts-management">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Mail className="h-6 w-6" />
            Email & Alerts Management
          </h2>
          <p className="text-muted-foreground">
            Manage email templates, configure alerts, and monitor email delivery.
          </p>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emails Sent Today</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-emails-today">
              {emailLogs.filter(log => 
                new Date(log.createdAt).toDateString() === new Date().toDateString()
              ).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Templates</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-active-templates">
              {emailTemplates.filter(template => template.isActive).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alert Configs</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-alert-configs">
              {alertConfigs.filter(config => config.isEnabled).length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="stat-delivery-rate">
              {emailLogs.length > 0 ? 
                Math.round((emailLogs.filter(log => log.status === 'sent').length / emailLogs.length) * 100) :
                0
              }%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="logs" className="space-y-6">
        <TabsList>
          <TabsTrigger value="logs">Email Logs</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="alerts">Alert Configs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Email Logs Tab */}
        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Email Delivery Logs</CardTitle>
              <CardDescription>
                Monitor all email deliveries, opens, and clicks across your platform.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sent At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emailLogs.map((log) => (
                    <TableRow key={log.id} data-testid={`email-log-${log.id}`}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{log.recipientEmail}</div>
                          {log.recipientName && (
                            <div className="text-sm text-muted-foreground">{log.recipientName}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate">{log.subject}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{log.emailType}</Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(log.status)}
                      </TableCell>
                      <TableCell>
                        {log.sentAt ? new Date(log.sentAt).toLocaleString() : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Email Templates</CardTitle>
                <CardDescription>
                  Create and manage email templates for automated communications.
                </CardDescription>
              </div>
              <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-add-template">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Template
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Email Template</DialogTitle>
                    <DialogDescription>
                      Create a new email template for automated communications.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="template-name">Template Name</Label>
                        <Input
                          id="template-name"
                          placeholder="Welcome Email"
                          value={newTemplate.templateName}
                          onChange={(e) => setNewTemplate({...newTemplate, templateName: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="template-key">Template Key</Label>
                        <Input
                          id="template-key"
                          placeholder="welcome_email"
                          value={newTemplate.templateKey}
                          onChange={(e) => setNewTemplate({...newTemplate, templateKey: e.target.value})}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="subject">Subject Line</Label>
                      <Input
                        id="subject"
                        placeholder="Welcome to NextUpNearMe!"
                        value={newTemplate.subject}
                        onChange={(e) => setNewTemplate({...newTemplate, subject: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="html-content">HTML Content</Label>
                      <Textarea
                        id="html-content"
                        placeholder="<h1>Welcome {{name}}!</h1>..."
                        className="min-h-32"
                        value={newTemplate.htmlContent}
                        onChange={(e) => setNewTemplate({...newTemplate, htmlContent: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={newTemplate.category} onValueChange={(value) => setNewTemplate({...newTemplate, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="business">Business</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="system">System</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setIsTemplateDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => createTemplateMutation.mutate(newTemplate)}
                      disabled={createTemplateMutation.isPending}
                    >
                      {createTemplateMutation.isPending ? 'Creating...' : 'Create Template'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Template</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Usage Count</TableHead>
                    <TableHead>Last Used</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {emailTemplates.map((template) => (
                    <TableRow key={template.id} data-testid={`template-${template.id}`}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{template.templateName}</div>
                          <div className="text-sm text-muted-foreground">{template.subject}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{template.category}</Badge>
                      </TableCell>
                      <TableCell>{template.usageCount}</TableCell>
                      <TableCell>
                        {template.lastUsedAt ? new Date(template.lastUsedAt).toLocaleDateString() : 'Never'}
                      </TableCell>
                      <TableCell>
                        {template.isActive ? (
                          <Badge variant="default">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => sendTestEmailMutation.mutate({
                              templateId: template.id, 
                              recipientEmail: 'admin@nextupnearme.com'
                            })}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alert Configs Tab */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle>Alert Configurations</CardTitle>
              <CardDescription>
                Configure automated alerts for admin notifications and system events.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Alert Type</TableHead>
                    <TableHead>Admin Emails</TableHead>
                    <TableHead>Cooldown</TableHead>
                    <TableHead>Trigger Count</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alertConfigs.map((config) => (
                    <TableRow key={config.id} data-testid={`alert-config-${config.id}`}>
                      <TableCell>
                        <div className="font-medium">{config.alertType.replace('_', ' ')}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{config.adminEmails.length} emails</div>
                      </TableCell>
                      <TableCell>
                        {config.cooldownMinutes > 0 ? `${config.cooldownMinutes}min` : 'None'}
                      </TableCell>
                      <TableCell>{config.triggerCount}</TableCell>
                      <TableCell>
                        <Switch 
                          checked={config.isEnabled}
                          onCheckedChange={(checked) => 
                            updateAlertMutation.mutate({
                              id: config.id,
                              updates: { isEnabled: checked }
                            })
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Performance Analytics</CardTitle>
                <CardDescription>
                  Track email delivery rates, open rates, and engagement metrics.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <BarChart3 size={48} className="mx-auto mb-4" />
                  <p>Email analytics dashboard coming soon</p>
                  <p className="text-sm mt-2">Track opens, clicks, and delivery performance</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}