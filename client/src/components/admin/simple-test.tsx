import { Button } from "@/components/ui/button";

export function SimpleTest() {
  const handleClick = () => {
    console.log('Simple test button clicked!');
    window.alert('Simple test button clicked!');
  };

  return (
    <div className="bg-yellow-100 p-4 mb-4 border border-yellow-300 rounded">
      <h3 className="font-bold text-black mb-2">Simple Button Test</h3>
      <Button onClick={handleClick} className="bg-red-500 hover:bg-red-600">
        CLICK ME - Simple Test
      </Button>
    </div>
  );
}