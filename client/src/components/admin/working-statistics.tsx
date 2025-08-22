import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatisticItem {
  key: string;
  label: string;
  value: number;
  isManual: boolean;
  description: string;
}

export function WorkingStatistics() {
  const { toast } = useToast();
  const [forceUpdate, setForceUpdate] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Force component to re-render and reload data
  const triggerUpdate = () => {
    setForceUpdate(prev => prev + 1);
  };

  useEffect(() => {
    loadAndRenderStatistics();
  }, [forceUpdate]);

  const loadAndRenderStatistics = async () => {
    const container = containerRef.current;
    if (!container) return;

    try {
      // Show loading
      container.innerHTML = `
        <div class="text-center py-8">
          <div class="animate-spin w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full mx-auto"></div>
          <p class="mt-4 text-gray-600">Loading statistics...</p>
        </div>
      `;

      const response = await fetch('/api/admin/statistics', {
        cache: 'no-cache',
        headers: { 'Cache-Control': 'no-cache' }
      });
      
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      
      const stats: StatisticItem[] = await response.json();
      console.log('Statistics loaded:', stats);
      
      // Clear and rebuild
      container.innerHTML = '';
      
      if (stats.length === 0) {
        container.innerHTML = '<div class="text-center py-4 text-gray-500">No statistics found</div>';
        return;
      }
      
      stats.forEach((stat) => {
        const statDiv = document.createElement('div');
        statDiv.className = 'flex items-center justify-between p-4 border rounded-lg mb-4';
        statDiv.innerHTML = `
          <div>
            <h3 class="font-medium text-lg">${stat.label}</h3>
            <p class="text-sm text-gray-500 mb-2">${stat.description}</p>
            <p class="text-3xl font-bold text-teal-600">${stat.value.toLocaleString()}</p>
          </div>
          <div class="text-right">
            <div class="mb-3">
              <span class="px-3 py-1 rounded text-sm font-medium ${
                stat.isManual ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
              }">
                ${stat.isManual ? 'MANUAL' : 'AUTO'}
              </span>
            </div>
            <button
              class="toggle-btn px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition-colors"
              data-key="${stat.key}"
              data-manual="${stat.isManual}"
            >
              Switch to ${stat.isManual ? 'Auto' : 'Manual'}
            </button>
          </div>
        `;
        container.appendChild(statDiv);
      });
      
      // Add click handlers
      container.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const target = e.target as HTMLButtonElement;
          const key = target.dataset.key!;
          const isManual = target.dataset.manual === 'true';
          
          console.log(`Toggling ${key} from ${isManual ? 'manual' : 'auto'}`);
          
          try {
            const response = await fetch(`/api/admin/statistics/${key}/toggle-mode`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ isManual: !isManual })
            });
            
            if (response.ok) {
              console.log(`Toggle successful for ${key}`);
              toast({ title: 'Success', description: 'Mode updated successfully' });
              triggerUpdate(); // Force reload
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
        });
      });
      
    } catch (error) {
      console.error('Failed to load statistics:', error);
      container.innerHTML = `<div class="text-center py-4 text-red-500">Failed to load: ${error}</div>`;
    }
  };

  const resetAll = async () => {
    try {
      console.log('Resetting all statistics...');
      const response = await fetch('/api/admin/statistics/reset-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        console.log('Reset successful');
        toast({ title: 'Success', description: 'All statistics reset to 0' });
        triggerUpdate(); // Force reload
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-black mb-2">Statistics Management</h2>
          <p className="text-gray-600">Working buttons with immediate UI updates (v{forceUpdate})</p>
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
          <CardTitle>Platform Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div ref={containerRef} className="space-y-4">
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full mx-auto"></div>
              <p className="mt-4 text-gray-600">Initializing...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}