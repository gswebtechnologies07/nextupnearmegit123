import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, AlertTriangle, TrendingUp, Activity } from "lucide-react";

interface SecurityStats {
  suspiciousActivities: number;
  blockedIPs: number;
  activeMonitoring: boolean;
  recentBlocks: Array<{
    ip: string;
    reason: string;
    timestamp: string;
    score: number;
  }>;
  totalRequestsToday: number;
  blockedRequestsToday: number;
  averageSpamScore: number;
}

export default function SecurityDashboard() {
  const { data: securityStats, isLoading } = useQuery<SecurityStats>({
    queryKey: ['/api/admin/security/stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Loading...</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!securityStats) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            Security monitoring data unavailable
          </p>
        </CardContent>
      </Card>
    );
  }

  const blockRate = securityStats.totalRequestsToday > 0 
    ? (securityStats.blockedRequestsToday / securityStats.totalRequestsToday * 100).toFixed(1)
    : '0';

  return (
    <div className="space-y-6" data-testid="security-dashboard">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Security Dashboard</h2>
          <p className="text-muted-foreground">
            Real-time security monitoring and threat detection
          </p>
        </div>
        <Badge 
          variant={securityStats.activeMonitoring ? "default" : "destructive"}
          className="flex items-center gap-1"
        >
          <Activity className="w-3 h-3" />
          {securityStats.activeMonitoring ? "Active" : "Inactive"}
        </Badge>
      </div>

      {/* Security Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Suspicious Activity</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="suspicious-count">
              {securityStats.suspiciousActivities}
            </div>
            <p className="text-xs text-muted-foreground">
              Active suspicious fingerprints
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Blocked IPs</CardTitle>
            <Shield className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="blocked-ips-count">
              {securityStats.blockedIPs}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently blocked IP addresses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Block Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="block-rate">
              {blockRate}%
            </div>
            <p className="text-xs text-muted-foreground">
              Of requests blocked today
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Spam Score</CardTitle>
            <Activity className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="avg-spam-score">
              {securityStats.averageSpamScore?.toFixed(1) || '0.0'}
            </div>
            <p className="text-xs text-muted-foreground">
              Average spam detection score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Security Events */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Security Events</CardTitle>
          <CardDescription>
            Latest blocked requests and security incidents
          </CardDescription>
        </CardHeader>
        <CardContent>
          {securityStats.recentBlocks?.length > 0 ? (
            <div className="space-y-3">
              {securityStats.recentBlocks.map((block, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-3 border rounded-lg"
                  data-testid={`security-event-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <Badge 
                      variant={block.score >= 70 ? "destructive" : "secondary"}
                      className="min-w-12 justify-center"
                    >
                      {block.score}
                    </Badge>
                    <div>
                      <p className="font-medium text-sm">IP: {block.ip}</p>
                      <p className="text-xs text-muted-foreground">
                        {block.reason}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      {new Date(block.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Shield className="mx-auto h-12 w-12 text-green-600 mb-4" />
              <p className="text-muted-foreground">No recent security incidents</p>
              <p className="text-sm text-muted-foreground mt-1">
                Your platform is secure and protected
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Security Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Security Actions</CardTitle>
          <CardDescription>
            Manage security settings and review blocked content
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <Button 
              variant="outline" 
              className="justify-start"
              data-testid="button-review-blocked"
            >
              <AlertTriangle className="mr-2 h-4 w-4" />
              Review Blocked Requests
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              data-testid="button-whitelist-management"
            >
              <Shield className="mr-2 h-4 w-4" />
              Manage Whitelist
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              data-testid="button-security-settings"
            >
              <Activity className="mr-2 h-4 w-4" />
              Security Settings
            </Button>
            <Button 
              variant="outline" 
              className="justify-start"
              data-testid="button-export-logs"
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Export Security Logs
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}