import { useState } from 'react';

export function DebugButtons() {
  const [count, setCount] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`${timestamp}: ${message}`, ...prev].slice(0, 10));
  };

  const testBasicClick = () => {
    console.log('Basic click test');
    addLog('Basic click test executed');
    setCount(count + 1);
  };

  const testFetchAPI = async () => {
    try {
      addLog('Starting fetch test...');
      console.log('Testing fetch to /api/admin/statistics');
      
      const response = await fetch('/api/admin/statistics');
      const data = await response.json();
      
      console.log('Fetch response:', data);
      addLog(`Fetch successful: ${data.length} items`);
    } catch (error) {
      // Log error safely without crashing Vite
      console.log('Fetch error:', error);
      addLog(`Fetch failed: ${error}`);
    }
  };

  const testToggleAPI = async () => {
    try {
      addLog('Testing toggle API...');
      console.log('Testing toggle API');
      
      const response = await fetch('/api/admin/statistics/totalListings/toggle-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isManual: true })
      });
      
      const result = await response.json();
      console.log('Toggle response:', result);
      addLog(`Toggle API: ${result.success ? 'SUCCESS' : 'FAILED'}`);
    } catch (error) {
      // Log error safely without crashing Vite
      console.log('Toggle error:', error);
      addLog(`Toggle failed: ${error}`);
    }
  };

  return (
    <div className="bg-red-50 border-2 border-red-500 p-6 mb-6 rounded-lg">
      <h2 className="text-xl font-bold text-red-800 mb-4">🔍 Debug Panel</h2>
      
      <div className="space-y-4">
        <div>
          <p className="mb-2">Count: <strong>{count}</strong></p>
          <div className="space-x-2">
            <button 
              onClick={testBasicClick}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
            >
              Test Basic Click (Count: {count})
            </button>
            
            <button 
              onClick={testFetchAPI}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
            >
              Test Fetch API
            </button>
            
            <button 
              onClick={testToggleAPI}
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded"
            >
              Test Toggle API
            </button>
          </div>
        </div>
        
        <div className="mt-4">
          <h3 className="font-semibold mb-2">Event Logs:</h3>
          <div className="bg-gray-100 p-3 rounded max-h-48 overflow-y-auto">
            {logs.length === 0 ? (
              <p className="text-gray-500">No events yet...</p>
            ) : (
              logs.map((log, index) => (
                <div key={index} className="text-sm font-mono mb-1">
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}