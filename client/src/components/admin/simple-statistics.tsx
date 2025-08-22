import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { BarChart3, Building2, MapPin, Mail, Users } from 'lucide-react';
import { SuperSimpleTest } from './super-simple-test';

interface PlatformStatistic {
  key: string;
  label: string;
  value: number;
  isManual: boolean;
  description: string;
}

export function SimpleStatistics() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingStats, setEditingStats] = useState<Record<string, number>>({});

  // Query to fetch platform statistics
  const { data: stats = [], isLoading } = useQuery<PlatformStatistic[]>({
    queryKey: ['/api/admin/statistics'],
    staleTime: 30000,
  });

  // Toggle mutation
  const toggleMutation = useMutation({
    mutationFn: async ({ key, isManual }: { key: string; isManual: boolean }) => {
      console.log('Toggle mutation starting:', key, isManual);
      const response = await fetch(`/api/admin/statistics/${key}/toggle-mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isManual })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Toggle mutation result:', result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
      toast({ title: 'Success', description: 'Mode updated successfully' });
    },
    onError: (error: any) => {
      console.error('Toggle mutation error:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to toggle mode',
        variant: 'destructive'
      });
    }
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: number }) => {
      const response = await fetch(`/api/admin/statistics/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value, isManual: true })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
      setEditingStats({});
      toast({ title: 'Success', description: 'Statistic updated successfully' });
    }
  });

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

  const handleToggleClick = async (stat: PlatformStatistic) => {
    console.log('Main button clicked for:', stat.key, !stat.isManual);
    
    try {
      const response = await fetch(`/api/admin/statistics/${stat.key}/toggle-mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isManual: !stat.isManual })
      });
      
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
        toast({ title: 'Success', description: 'Mode updated successfully' });
        console.log('Main button success for:', stat.key);
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error: any) {
      console.error('Main button error:', error);
      toast({ 
        title: 'Error', 
        description: 'Failed to toggle mode',
        variant: 'destructive'
      });
    }
  };

  const handleEditClick = (key: string, value: number) => {
    setEditingStats({ ...editingStats, [key]: value });
  };

  const handleSaveClick = (key: string) => {
    const value = editingStats[key];
    if (value !== undefined) {
      updateMutation.mutate({ key, value });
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
    <div className="space-y-6">
      <SuperSimpleTest />
      
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-black mb-2">Platform Statistics</h2>
        <p className="text-gray-600">
          Manage platform statistics with manual override capabilities
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Statistics Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.map((stat: PlatformStatistic) => {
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
                        <Badge variant={stat.isManual ? 'secondary' : 'default'}>
                          {stat.isManual ? 'Manual' : 'Auto'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {isEditing ? (
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            value={editingStats[stat.key]}
                            onChange={(e) => setEditingStats({
                              ...editingStats,
                              [stat.key]: parseInt(e.target.value) || 0
                            })}
                            className="w-24"
                          />
                          <button 
                            onClick={() => handleSaveClick(stat.key)}
                            className="px-3 py-1 bg-teal-600 text-white text-sm rounded hover:bg-teal-700"
                          >
                            Save
                          </button>
                          <button 
                            onClick={() => {
                              const newEditing = { ...editingStats };
                              delete newEditing[stat.key];
                              setEditingStats(newEditing);
                            }}
                            className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-4">
                          <span className="text-2xl font-bold text-teal-600">
                            {stat.value.toLocaleString()}
                          </span>
                          {stat.isManual && (
                            <button
                              onClick={() => handleEditClick(stat.key, stat.value)}
                              className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                            >
                              Edit
                            </button>
                          )}
                        </div>
                      )}
                      
                      <button
                        onClick={async () => {
                          console.log('HTML button clicked for:', stat.key);
                          try {
                            const response = await fetch(`/api/admin/statistics/${stat.key}/toggle-mode`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isManual: !stat.isManual })
                            });
                            
                            if (response.ok) {
                              queryClient.invalidateQueries({ queryKey: ['/api/admin/statistics'] });
                              toast({ title: 'Success', description: 'Mode updated successfully' });
                            }
                          } catch (error) {
                            console.error('Toggle error:', error);
                          }
                        }}
                        data-testid={`toggle-${stat.key}`}
                        className={`px-4 py-2 text-sm font-medium rounded-md border transition-colors ${
                          stat.isManual 
                            ? 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50' 
                            : 'bg-teal-600 border-teal-600 text-white hover:bg-teal-700'
                        }`}
                      >
                        {stat.isManual ? 'Switch to Auto' : 'Switch to Manual'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}