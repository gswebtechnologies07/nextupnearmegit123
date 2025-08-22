import { Button } from "@/components/ui/button";
import { useState } from "react";

export function TestButtons() {
  const [count, setCount] = useState(0);
  
  const handleClick = () => {
    console.log('Test button clicked!', count);
    alert(`Test button clicked! Count: ${count}`);
    setCount(count + 1);
  };

  return (
    <div className="p-4 space-y-4 border rounded-lg bg-white">
      <h3 className="font-bold">Button Test Component</h3>
      <p>Count: {count}</p>
      
      <div className="space-x-2">
        <Button onClick={handleClick} data-testid="test-button-primary">
          Test Button (Primary)
        </Button>
        
        <Button variant="outline" onClick={handleClick} data-testid="test-button-outline">
          Test Button (Outline)
        </Button>
        
        <button 
          className="px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700"
          onClick={handleClick}
          data-testid="test-button-native"
        >
          Native Button
        </button>
      </div>
    </div>
  );
}