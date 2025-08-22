import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatisticItem {
  key: string;
  label: string;
  value: number;
  isManual: boolean;
  description: string;
}

export function BasicStatistics() {
  const { toast } = useToast();
  const [statistics, setStatistics] = useState<StatisticItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Load statistics
  const loadData = async () => {
    try {
      const response = await fetch('/api/admin/statistics', {
        cache: 'no-cache',
        headers: { 'Cache-Control': 'no-cache' }
      });
      if (response.ok) {
        const data = await response.json();
        setStatistics(data);
        console.log('Statistics loaded:', data);
      }
    } catch (error) {
      console.error('Failed to load statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Toggle mode function
  const toggleMode = async (key: string, currentIsManual: boolean) => {
    try {
      console.log(`Toggling ${key} from ${currentIsManual ? 'manual' : 'auto'} to ${!currentIsManual ? 'manual' : 'auto'}`);
      
      const response = await fetch(`/api/admin/statistics/${key}/toggle-mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isManual: !currentIsManual })
      });

      if (response.ok) {
        console.log(`Toggle successful for ${key}`);
        toast({ title: 'Success', description: 'Mode updated successfully' });
        
        // Immediately reload data
        await loadData();
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('Toggle failed:', error);
      toast({ 
        title: 'Error', 
        description: 'Failed to toggle mode',
        variant: 'destructive'
      });
    }
  };

  // Reset all statistics
  const resetAll = async () => {
    try {
      console.log('Resetting all statistics to 0');
      const response = await fetch('/api/admin/statistics/reset-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        console.log('Reset successful');
        toast({ title: 'Success', description: 'All statistics reset to 0' });
        
        // Immediately reload data
        await loadData();
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('Reset failed:', error);
      toast({ 
        title: 'Error', 
        description: 'Failed to reset statistics',
        variant: 'destructive'
      });
    }
  };

  if (loading) {
    return <div>Loading statistics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-black mb-2">Statistics Management</h2>
          <p className="text-gray-600">Simple statistics management with database integration</p>
        </div>
        <button
          onClick={resetAll}
          className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
        >
          Reset All to 0
        </button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Statistics ({statistics.length} items)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {statistics.map((stat) => (
              <div key={stat.key} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h3 className="font-medium">{stat.label}</h3>
                  <p className="text-sm text-gray-500">{stat.description}</p>
                  <p className="text-2xl font-bold text-teal-600">{stat.value.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <div className="mb-2">
                    <span className={`px-2 py-1 rounded text-xs ${
                      stat.isManual ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {stat.isManual ? 'Manual' : 'Auto'}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleMode(stat.key, stat.isManual)}
                    className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                  >
                    Switch to {stat.isManual ? 'Auto' : 'Manual'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}