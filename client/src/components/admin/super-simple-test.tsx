import { useState } from 'react';

export function SuperSimpleTest() {
  const [count, setCount] = useState(0);
  
  return (
    <div style={{ 
      backgroundColor: 'red', 
      color: 'white', 
      padding: '20px', 
      margin: '20px',
      fontSize: '24px',
      fontWeight: 'bold'
    }}>
      <h1>SUPER SIMPLE TEST</h1>
      <p>Count: {count}</p>
      <button 
        style={{
          backgroundColor: 'yellow',
          color: 'black',
          padding: '10px 20px',
          fontSize: '18px',
          border: '2px solid black',
          margin: '10px'
        }}
        onClick={() => {
          console.log('SUPER SIMPLE BUTTON CLICKED!', count);
          setCount(count + 1);
        }}
      >
        CLICK ME! (Count: {count})
      </button>
    </div>
  );
}