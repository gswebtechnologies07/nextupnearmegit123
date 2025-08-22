import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  ChevronDown, 
  ChevronRight, 
  Info, 
  Users, 
  Building2, 
  MapPin, 
  BarChart3, 
  Mail, 
  Shield, 
  Settings,
  CreditCard,
  Database,
  Eye,
  Edit,
  Send,
  CheckCircle
} from 'lucide-react';

interface TutorialSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  features: string[];
  workflow?: string[];
}

export default function AdminTutorial() {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const tutorialSections: TutorialSection[] = [
    {
      id: 'stats',
      title: 'Platform Statistics Management',
      icon: <BarChart3 className="h-5 w-5" />,
      description: 'Control all website numbers and manage manual business additions',
      features: [
        'Toggle between Manual and Automated number calculations',
        'Set custom values for total listings, cities, subscribers, and featured businesses',
        'Real-time updates across homepage, about page, and admin dashboard',
        'Perfect for controlling platform perception during early growth',
        'Add businesses directly with complete tier, status, and contact controls'
      ],
      workflow: [
        'Choose "Manual Mode" to set custom platform numbers',
        'Enter desired statistics (listings, cities, subscribers, etc.)',
        'Click "Update Stats" to apply changes instantly across all pages',
        'Use "Add New Business" to manually populate listings during buildup',
        'Set business tier (Free, Enhanced $9.99, Featured $29.99)',
        'Control business status (pending, approved, recently opened, flagged)'
      ]
    },
    {
      id: 'cities',
      title: 'City Launch Management',
      icon: <MapPin className="h-5 w-5" />,
      description: 'Manage city launches, waitlists, and email notifications',
      features: [
        'Cities auto-populate when businesses are added to new locations',
        'Manual city addition for preparing future market launches',
        'Waitlist management - users can join before city goes live',
        'One-click city activation sends launch emails to all waitlist subscribers',
        'Track waitlist size, business count, and launch engagement',
        'Professional email templates for launch announcements and waitlist confirmations'
      ],
      workflow: [
        'View all cities in "City Launch Manager" section',
        'Add cities manually using "Add New City" button',
        'Monitor waitlist subscribers for each inactive city',
        'Click "Launch City" to activate and send emails to all waitlist members',
        'Track launch success with email delivery status and subscriber engagement',
        'Cities automatically become active when first business is added'
      ]
    },
    {
      id: 'business',
      title: 'Business & Listing Management',
      icon: <Building2 className="h-5 w-5" />,
      description: 'Comprehensive business administration and tier management',
      features: [
        'View all business submissions and their current status',
        'Approve, reject, or flag businesses for review',
        'Manage tier upgrades and payment processing',
        'Edit business information, categories, and opening dates',
        'Control featured status and homepage placement',
        'Send notification emails to business owners'
      ],
      workflow: [
        'Navigate to "Businesses" tab to view all listings',
        'Review pending submissions and approve/reject as needed',
        'Edit business details by clicking on any listing',
        'Upgrade businesses to Enhanced ($9.99) or Featured ($29.99) tiers',
        'Toggle featured status for premium tier businesses',
        'Send status update emails directly from admin interface'
      ]
    },
    {
      id: 'payments',
      title: 'Stripe Payment Processing',
      icon: <CreditCard className="h-5 w-5" />,
      description: 'Handle business tier upgrades and subscription management',
      features: [
        'Process $9.99 Enhanced tier upgrades (contact info, description, images)',
        'Handle $29.99 Featured tier upgrades (top placement, analytics, homepage)',
        'Secure payment processing with Stripe integration',
        'Automatic tier activation after successful payment',
        'Payment history and subscription management',
        'Refund processing and billing dispute resolution'
      ],
      workflow: [
        'Business owners submit upgrade requests through listing forms',
        'Payment processing happens automatically via Stripe',
        'Business tier is upgraded immediately after successful payment',
        'Enhanced businesses unlock contact details and description fields',
        'Featured businesses gain homepage placement and analytics dashboard',
        'Admin can manually adjust tiers or process refunds if needed'
      ]
    },
    {
      id: 'users',
      title: 'User & Subscriber Management',
      icon: <Users className="h-5 w-5" />,
      description: 'Manage user accounts, subscriptions, and engagement',
      features: [
        'Weekly digest subscriber management and email campaigns',
        'City waitlist subscriber tracking and notifications',
        'User engagement analytics and activity monitoring',
        'Spam prevention and user moderation tools',
        'Email unsubscribe management and preference centers',
        'User support ticket system and response tracking'
      ],
      workflow: [
        'View subscriber lists in "Users" tab',
        'Monitor monthly digest engagement and open rates',
        'Manage city waitlist subscribers and send targeted updates',
        'Handle user complaints and moderation requests',
        'Process unsubscribe requests and update preferences',
        'Send broadcast emails for platform updates or announcements'
      ]
    },
    {
      id: 'security',
      title: 'Security & System Monitoring',
      icon: <Shield className="h-5 w-5" />,
      description: 'Platform security, monitoring, and maintenance tools',
      features: [
        'Real-time system health monitoring and alerts',
        'Security threat detection and prevention',
        'Database backup and recovery management',
        'API rate limiting and abuse prevention',
        'Login attempt monitoring and suspicious activity alerts',
        'System performance metrics and optimization recommendations'
      ],
      workflow: [
        'Monitor security dashboard for threats and anomalies',
        'Review login attempts and flag suspicious activity',
        'Perform regular database backups and integrity checks',
        'Update API rate limits based on usage patterns',
        'Investigate and respond to security alerts promptly',
        'Generate system health reports for stakeholders'
      ]
    }
  ];

  const quickActions = [
    { title: 'Add New Business', icon: <Building2 className="h-4 w-4" />, location: 'Stats Tab → Manual Business Form' },
    { title: 'Launch City', icon: <Send className="h-4 w-4" />, location: 'Stats Tab → City Launch Manager' },
    { title: 'Update Platform Numbers', icon: <Edit className="h-4 w-4" />, location: 'Stats Tab → Platform Statistics' },
    { title: 'Process Payment', icon: <CreditCard className="h-4 w-4" />, location: 'Businesses Tab → Tier Management' },
    { title: 'View Analytics', icon: <BarChart3 className="h-4 w-4" />, location: 'Analytics Tab → Dashboard' },
    { title: 'Send Email Campaign', icon: <Mail className="h-4 w-4" />, location: 'Users Tab → Email Management' }
  ];

  return (
    <div className="space-y-6" data-testid="admin-tutorial">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            NextUpNearMe Admin Console Tutorial
          </CardTitle>
          <CardDescription>
            Comprehensive guide to managing your local discovery platform
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks you'll perform regularly</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                {action.icon}
                <div>
                  <div className="font-medium text-sm">{action.title}</div>
                  <div className="text-xs text-muted-foreground">{action.location}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* ZIP Code Information Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>ZIP Code Handling:</strong> Cities automatically support all ZIP codes within their boundaries. 
          When users search by ZIP code, the system maps it to the appropriate city. No manual ZIP code 
          entry is required - the platform handles this automatically through location services.
        </AlertDescription>
      </Alert>

      {/* Detailed Sections */}
      <div className="space-y-4">
        {tutorialSections.map((section) => (
          <Card key={section.id}>
            <Collapsible>
              <CollapsibleTrigger 
                className="w-full"
                onClick={() => toggleSection(section.id)}
              >
                <CardHeader className="hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {section.icon}
                      <div className="text-left">
                        <CardTitle className="text-lg">{section.title}</CardTitle>
                        <CardDescription>{section.description}</CardDescription>
                      </div>
                    </div>
                    {expandedSections.includes(section.id) ? (
                      <ChevronDown className="h-5 w-5" />
                    ) : (
                      <ChevronRight className="h-5 w-5" />
                    )}
                  </div>
                </CardHeader>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        Key Features
                      </h4>
                      <ul className="space-y-1 text-sm text-muted-foreground ml-6">
                        {section.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-green-600 mt-1">•</span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {section.workflow && (
                      <div>
                        <h4 className="font-medium mb-2 flex items-center gap-2">
                          <Settings className="h-4 w-4 text-blue-600" />
                          Step-by-Step Workflow
                        </h4>
                        <ol className="space-y-2 text-sm text-muted-foreground ml-6">
                          {section.workflow.map((step, index) => (
                            <li key={index} className="flex items-start gap-3">
                              <Badge variant="outline" className="mt-0.5 min-w-[24px] h-5 flex items-center justify-center text-xs">
                                {index + 1}
                              </Badge>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        ))}
      </div>

      {/* Support Information */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-900">Need Additional Help?</CardTitle>
          <CardDescription className="text-blue-700">
            Resources for advanced platform management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm">
              <Database className="h-4 w-4 text-blue-600" />
              <span><strong>Database:</strong> All changes are automatically saved to PostgreSQL</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-blue-600" />
              <span><strong>Email System:</strong> Powered by MailerSend with professional templates</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <CreditCard className="h-4 w-4 text-blue-600" />
              <span><strong>Payments:</strong> Secure processing via Stripe for business upgrades</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4 text-blue-600" />
              <span><strong>Security:</strong> Enterprise-grade protection with real-time monitoring</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}