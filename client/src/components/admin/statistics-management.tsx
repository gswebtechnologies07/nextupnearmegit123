import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Switch,
} from '@/components/ui/switch';
import {
  BarChart3,
  Users,
  Building2,
  MapPin,
  Mail,
  TrendingUp,
  Edit3,
  Save,
  RotateCcw,
} from 'lucide-react';

interface Statistic {
  key: string;
  label: string;
  value: number;
  isManual: boolean;
  description: string;
}

export default function StatisticsManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingStats, setEditingStats] = useState<{ [key: string]: number }>({});

  // Fetch statistics
  const { data: statistics = [], isLoading } = useQuery<Statistic[]>({
    queryKey: ['/api/admin/statistics'],
  });

  // Update statistic mutation
  const updateStatMutation = useMutation({
    mutationFn: async ({ key, value, isManual }: { key: string; value: number; isManual: boolean }) => {
      return apiRequest('PUT', `/api/admin/statistics/${key}`, { value, isManual });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] }); // Also refresh main stats
      setEditingStats({});
      toast({
        title: "Statistics Updated",
        description: "Platform statistics have been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update statistics",
        variant: "destructive",
      });
    },
  });

  // Toggle automatic/manual mode mutation
  const toggleModeMutation = useMutation({
    mutationFn: async ({ key, isManual }: { key: string; isManual: boolean }) => {
      return apiRequest('POST', `/api/admin/statistics/${key}/toggle-mode`, { isManual });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
      toast({
        title: "Mode Updated",
        description: "Statistics calculation mode has been updated.",
      });
    },
  });

  const handleSaveEdit = (key: string) => {
    const value = editingStats[key];
    if (value !== undefined) {
      updateStatMutation.mutate({ key, value, isManual: true });
    }
  };

  const handleCancelEdit = (key: string) => {
    const newEditing = { ...editingStats };
    delete newEditing[key];
    setEditingStats(newEditing);
  };

  const startEditing = (key: string, currentValue: number) => {
    setEditingStats({ ...editingStats, [key]: currentValue });
  };

  const getStatIcon = (key: string) => {
    switch (key) {
      case 'totalListings':
      case 'liveListings':
      case 'featuredListings':
        return Building2;
      case 'totalCities':
      case 'launchedCities':
        return MapPin;
      case 'totalSubscribers':
        return Mail;
      case 'totalUsers':
        return Users;
      default:
        return BarChart3;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="statistics-management">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Platform Statistics Management
          </CardTitle>
          <p className="text-sm text-gray-600">
            Control how your homepage statistics are calculated and displayed. 
            Toggle between automatic calculation and manual entry for each statistic.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {statistics.map((stat) => {
              const StatIcon = getStatIcon(stat.key);
              const isEditing = stat.key in editingStats;
              
              return (
                <div
                  key={stat.key}
                  className="flex items-center justify-between p-4 border rounded-lg"
                  data-testid={`stat-${stat.key}`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <StatIcon className="w-5 h-5 text-gray-500" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{stat.label}</h4>
                        <Badge variant={stat.isManual ? "secondary" : "default"}>
                          {stat.isManual ? "Manual" : "Automatic"}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {/* Value Display/Edit */}
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={editingStats[stat.key]}
                            onChange={(e) => setEditingStats({
                              ...editingStats,
                              [stat.key]: parseInt(e.target.value) || 0
                            })}
                            className="w-20"
                            data-testid={`input-${stat.key}`}
                          />
                          <Button
                            size="sm"
                            onClick={() => handleSaveEdit(stat.key)}
                            disabled={updateStatMutation.isPending}
                            data-testid={`save-${stat.key}`}
                          >
                            <Save className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCancelEdit(stat.key)}
                            data-testid={`cancel-${stat.key}`}
                          >
                            <RotateCcw className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-2xl font-bold text-teal-600">
                            {stat.value.toLocaleString()}
                          </span>
                          {stat.isManual && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startEditing(stat.key, stat.value)}
                              data-testid={`edit-${stat.key}`}
                            >
                              <Edit3 className="w-3 h-3" />
                            </Button>
                          )}
                        </div>
                      )}
                      
                      {/* Auto/Manual Toggle */}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`toggle-${stat.key}`} className="text-xs">
                          Auto
                        </Label>
                        <Switch
                          id={`toggle-${stat.key}`}
                          checked={stat.isManual}
                          onCheckedChange={(isManual) => 
                            toggleModeMutation.mutate({ key: stat.key, isManual })
                          }
                          data-testid={`toggle-mode-${stat.key}`}
                        />
                        <Label htmlFor={`toggle-${stat.key}`} className="text-xs">
                          Manual
                        </Label>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {statistics.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <BarChart3 size={48} className="mx-auto mb-4 text-gray-400" />
              <p>No statistics found</p>
              <p className="text-sm mt-2">Statistics will be populated automatically</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Statistics Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-blue-700">
            <p><strong>Automatic Mode:</strong> Numbers are calculated in real-time from your database</p>
            <p><strong>Manual Mode:</strong> You control the exact numbers shown on your homepage</p>
            <p><strong>Launch Strategy:</strong> Use manual mode during launch to show aspirational numbers that encourage growth</p>
            <p><strong>Post-Launch:</strong> Switch to automatic mode to show authentic, real-time platform growth</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}