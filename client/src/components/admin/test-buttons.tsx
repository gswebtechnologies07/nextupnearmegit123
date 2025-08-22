import { useState } from 'react';

export function TestButtons() {
  const [message, setMessage] = useState('Ready to test');
  const [clickCount, setClickCount] = useState(0);

  // Test 1: Basic React state
  const testReactState = () => {
    setClickCount(prev => prev + 1);
    setMessage(`React state works! Clicks: ${clickCount + 1}`);
    console.log('React state test - click count:', clickCount + 1);
  };

  // Test 2: DOM manipulation
  const testDOMManipulation = () => {
    const element = document.getElementById('dom-test-target');
    if (element) {
      element.style.backgroundColor = element.style.backgroundColor === 'red' ? 'green' : 'red';
      element.textContent = `DOM updated at ${new Date().toLocaleTimeString()}`;
      setMessage('DOM manipulation works!');
      console.log('DOM test successful');
    } else {
      setMessage('DOM test failed - element not found');
      console.log('DOM test failed - element not found');
    }
  };

  // Test 3: Event propagation
  const testEventPropagation = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMessage('Event handling works!');
    console.log('Event test - type:', e.type, 'target:', e.target);
  };

  return (
    <div className="bg-yellow-50 border-2 border-yellow-500 p-6 mb-6 rounded-lg">
      <h2 className="text-xl font-bold text-yellow-800 mb-4">🧪 React Test Panel</h2>
      
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-lg font-semibold">Status: <span className="text-green-600">{message}</span></p>
        </div>
        
        <div className="space-x-4">
          <button 
            onClick={testReactState}
            className="bg-blue-500 hover:bg-blue-700 text-white px-4 py-2 rounded font-bold"
          >
            Test React State ({clickCount})
          </button>
          
          <button 
            onClick={testDOMManipulation}
            className="bg-green-500 hover:bg-green-700 text-white px-4 py-2 rounded font-bold"
          >
            Test DOM Manipulation
          </button>
          
          <button 
            onClick={testEventPropagation}
            className="bg-purple-500 hover:bg-purple-700 text-white px-4 py-2 rounded font-bold"
          >
            Test Event Handling
          </button>
        </div>
        
        <div 
          id="dom-test-target" 
          className="p-4 border-2 border-gray-300 rounded"
          style={{ backgroundColor: 'lightgray' }}
        >
          DOM test target - waiting for test
        </div>
      </div>
    </div>
  );
}