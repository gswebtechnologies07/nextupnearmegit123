import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function DirectStatistics() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-black mb-2">Statistics Management</h2>
          <p className="text-gray-600">Direct DOM manipulation for reliable updates</p>
        </div>
        <button
          id="reset-all-btn"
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
          <div id="statistics-container" className="space-y-4">
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-teal-600 border-t-transparent rounded-full mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading statistics...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Initialize the component with direct DOM manipulation
if (typeof window !== 'undefined') {
  // Use MutationObserver to detect when the component is mounted
  const observer = new MutationObserver(() => {
    if (document.getElementById('statistics-container')) {
      initDirectStatistics();
      observer.disconnect();
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Also try on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initDirectStatistics, 1000);
  });

  // And on window load
  window.addEventListener('load', () => {
    setTimeout(initDirectStatistics, 500);
  });
}

function initDirectStatistics() {
  console.log('Initializing direct statistics component');
  
  const container = document.getElementById('statistics-container');
  const resetBtn = document.getElementById('reset-all-btn');
  
  if (!container) {
    console.log('Statistics container not found, will try again when it appears...');
    return;
  }

  console.log('Container found, loading statistics...');

  // Load and display statistics
  async function loadStats() {
    try {
      console.log('Fetching statistics from API...');
      const response = await fetch('/api/admin/statistics', {
        cache: 'no-cache',
        headers: { 'Cache-Control': 'no-cache' }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const stats = await response.json();
      console.log('Statistics loaded:', stats);
      
      // Clear container and rebuild
      container.innerHTML = '';
      
      if (stats.length === 0) {
        container.innerHTML = '<div class="text-center py-4 text-gray-500">No statistics found</div>';
        return;
      }
      
      stats.forEach((stat: any) => {
        const statDiv = document.createElement('div');
        statDiv.className = 'flex items-center justify-between p-4 border rounded-lg';
        
        // Create left side content
        const leftDiv = document.createElement('div');
        
        const titleH3 = document.createElement('h3');
        titleH3.className = 'font-medium';
        titleH3.textContent = stat.label;
        leftDiv.appendChild(titleH3);
        
        const descP = document.createElement('p');
        descP.className = 'text-sm text-gray-500';
        descP.textContent = stat.description;
        leftDiv.appendChild(descP);
        
        const valueP = document.createElement('p');
        valueP.className = 'text-2xl font-bold text-teal-600';
        valueP.textContent = stat.value.toLocaleString();
        leftDiv.appendChild(valueP);
        
        // Create right side content
        const rightDiv = document.createElement('div');
        rightDiv.className = 'text-right';
        
        const statusDiv = document.createElement('div');
        statusDiv.className = 'mb-2';
        
        const statusSpan = document.createElement('span');
        statusSpan.className = `px-2 py-1 rounded text-xs ${
          stat.isManual ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
        }`;
        statusSpan.textContent = stat.isManual ? 'Manual' : 'Auto';
        statusDiv.appendChild(statusSpan);
        
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'toggle-btn px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors';
        toggleBtn.setAttribute('data-key', stat.key);
        toggleBtn.setAttribute('data-manual', stat.isManual.toString());
        toggleBtn.textContent = `Switch to ${stat.isManual ? 'Auto' : 'Manual'}`;
        
        rightDiv.appendChild(statusDiv);
        rightDiv.appendChild(toggleBtn);
        
        statDiv.appendChild(leftDiv);
        statDiv.appendChild(rightDiv);
        container.appendChild(statDiv);
      });
      
      // Add click handlers to toggle buttons
      document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          const target = e.target as HTMLButtonElement;
          const key = target.dataset.key;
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
              showToast('Mode updated successfully', 'success');
              await loadStats(); // Reload everything
            } else {
              throw new Error(`HTTP ${response.status}`);
            }
          } catch (error) {
            console.log('Toggle failed:', error);
            showToast('Failed to toggle mode', 'error');
          }
        });
      });
      
    } catch (error) {
      console.log('Failed to load statistics:', error);
      
      // Create error message safely without innerHTML
      container.innerHTML = '';
      const errorDiv = document.createElement('div');
      errorDiv.className = 'text-center py-4 text-red-500';
      errorDiv.textContent = `Failed to load statistics: ${error}`;
      container.appendChild(errorDiv);
    }
  }

  // Reset all function
  async function resetAll() {
    try {
      console.log('Resetting all statistics...');
      const response = await fetch('/api/admin/statistics/reset-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        console.log('Reset successful');
        showToast('All statistics reset to 0', 'success');
        await loadStats(); // Reload everything
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      console.log('Reset failed:', error);
      showToast('Failed to reset statistics', 'error');
    }
  }

  // Simple toast notification
  function showToast(message: string, type: 'success' | 'error') {
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 px-4 py-2 rounded shadow-lg text-white z-50 ${
      type === 'success' ? 'bg-green-600' : 'bg-red-600'
    }`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 3000);
  }

  // Add reset button handler
  if (resetBtn) {
    resetBtn.addEventListener('click', resetAll);
  }

  // Initial load
  loadStats();
  
  console.log('Direct statistics component initialized successfully');
}

// Export for manual initialization if needed
(window as any).initDirectStatistics = initDirectStatistics;