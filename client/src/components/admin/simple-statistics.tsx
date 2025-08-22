import { useState, useEffect } from 'react';

import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { BarChart3, Building2, MapPin, Mail, Users } from 'lucide-react';


interface PlatformStatistic {
  key: string;
  label: string;
  value: number;
  isManual: boolean;
  description: string;
}

export function SimpleStatistics() {
  const { toast } = useToast();
  const [editingStats, setEditingStats] = useState<Record<string, number>>({});
  const [stats, setStats] = useState<PlatformStatistic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load statistics data directly
  const loadStats = async () => {
    try {
      setIsLoading(true);
      console.log('Loading stats...');
      const response = await fetch('/api/admin/statistics', {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Stats loaded from server:', data);
        setStats([...data]); // Force new array reference
        setRefreshKey(prev => prev + 1); // Force re-render
        console.log('State updated, stats now:', data);
      } else {
        console.error('Failed to load stats:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Load stats on component mount
  useEffect(() => {
    loadStats();
  }, []);

  // Reset all statistics to 0
  const resetAllStats = async () => {
    try {
      console.log('=== RESET BUTTON CLICKED ===');
      const response = await fetch('/api/admin/statistics/reset-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      console.log('Reset response:', response.status, response.ok);
      if (response.ok) {
        console.log('About to reload stats after reset...');
        await loadStats();
        console.log('Stats reloaded after reset');
        toast({ title: 'Success', description: 'All statistics reset to 0' });
        
        // Force complete UI refresh
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        console.error('Reset failed with status:', response.status);
      }
    } catch (error) {
      console.error('Reset error:', error);
      toast({ 
        title: 'Error', 
        description: 'Failed to reset statistics',
        variant: 'destructive'
      });
    }
    console.log('=== RESET BUTTON END ===');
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

  const handleToggleClick = async (stat: PlatformStatistic) => {
    console.log('Main button clicked for:', stat.key, !stat.isManual);
    
    try {
      const response = await fetch(`/api/admin/statistics/${stat.key}/toggle-mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isManual: !stat.isManual })
      });
      
      if (response.ok) {
        await loadStats(); // Reload stats directly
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

  const handleSaveClick = async (key: string) => {
    const value = editingStats[key];
    if (value !== undefined) {
      try {
        const response = await fetch(`/api/admin/statistics/${key}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value, isManual: true })
        });
        
        if (response.ok) {
          await loadStats();
          setEditingStats({});
          toast({ title: 'Success', description: 'Statistic updated successfully' });
        }
      } catch (error) {
        console.error('Save error:', error);
        toast({ 
          title: 'Error', 
          description: 'Failed to save statistic',
          variant: 'destructive'
        });
      }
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

      
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-black mb-2">Platform Statistics</h2>
          <p className="text-gray-600">
            Manage platform statistics with manual override capabilities
          </p>
        </div>
        <button
          onClick={resetAllStats}
          className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
        >
          Reset All to 0
        </button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Statistics Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4" key={refreshKey}>
            <div className="mb-4 p-4 bg-gray-100 rounded text-sm">
              <strong>Debug Info:</strong> Loaded {stats.length} stats. Refresh: {refreshKey}
              {stats.length > 0 && ` First stat: ${stats[0].label} = ${stats[0].value} (${stats[0].isManual ? 'Manual' : 'Auto'})`}
            </div>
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
                          console.log('=== BUTTON CLICKED ===');
                          console.log('Button clicked for:', stat.key, 'Current isManual:', stat.isManual);
                          try {
                            const response = await fetch(`/api/admin/statistics/${stat.key}/toggle-mode`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ isManual: !stat.isManual })
                            });
                            
                            console.log('Toggle response:', response.status, response.ok);
                            if (response.ok) {
                              console.log('About to reload stats...');
                              await loadStats(); // Reload stats directly
                              console.log('Stats reloaded, showing success toast');
                              toast({ title: 'Success', description: 'Mode updated successfully' });
                              
                              // Force complete UI refresh
                              setTimeout(() => {
                                window.location.reload();
                              }, 1000);
                            } else {
                              console.error('Toggle failed with status:', response.status);
                            }
                          } catch (error) {
                            console.error('Toggle error:', error);
                          }
                          console.log('=== BUTTON CLICK END ===');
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