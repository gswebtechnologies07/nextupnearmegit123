import { Button } from '@/components/ui/button';

export function MinimalButtonTest() {
  const handleClick = () => {
    console.log('MINIMAL BUTTON CLICKED!');
    alert('Button clicked successfully!');
  };

  return (
    <div className="bg-red-100 border-4 border-red-500 p-8 mb-6">
      <h2 className="text-2xl font-bold mb-4">🚨 MINIMAL BUTTON TEST</h2>
      
      <div className="space-y-4">
        {/* Test 1: Standard HTML button */}
        <button 
          onClick={() => {
            console.log('HTML BUTTON CLICKED!');
            alert('HTML button works!');
          }}
          className="bg-red-500 text-white px-6 py-3 text-xl font-bold"
        >
          HTML BUTTON TEST
        </button>
        
        {/* Test 2: shadcn/ui Button component */}
        <Button 
          onClick={handleClick}
          className="bg-blue-500 text-white px-6 py-3 text-xl font-bold"
          size="lg"
        >
          SHADCN BUTTON TEST
        </Button>
        
        {/* Test 3: Button with inline handler */}
        <Button 
          onClick={() => console.log('INLINE HANDLER CLICKED!')}
          className="bg-green-500 text-white px-6 py-3 text-xl font-bold"
          size="lg"
        >
          INLINE HANDLER TEST
        </Button>
      </div>
    </div>
  );
}