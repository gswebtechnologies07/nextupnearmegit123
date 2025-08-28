import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

interface CaptchaFieldProps {
  onVerify: (isValid: boolean) => void;
  className?: string;
}

export default function CaptchaField({ onVerify, className = "" }: CaptchaFieldProps) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState(0);

  const generateQuestion = () => {
    const operations = [
      { type: 'add', symbol: '+' },
      { type: 'subtract', symbol: '-' },
      { type: 'multiply', symbol: '×' }
    ];
    
    const operation = operations[Math.floor(Math.random() * operations.length)];
    let num1, num2, result;
    
    switch (operation.type) {
      case 'add':
        num1 = Math.floor(Math.random() * 20) + 1;
        num2 = Math.floor(Math.random() * 20) + 1;
        result = num1 + num2;
        break;
      case 'subtract':
        num1 = Math.floor(Math.random() * 20) + 10;
        num2 = Math.floor(Math.random() * 10) + 1;
        result = num1 - num2;
        break;
      case 'multiply':
        num1 = Math.floor(Math.random() * 10) + 1;
        num2 = Math.floor(Math.random() * 10) + 1;
        result = num1 * num2;
        break;
      default:
        num1 = 5;
        num2 = 3;
        result = 8;
    }
    
    setQuestion(`${num1} ${operation.symbol} ${num2} = ?`);
    setCorrectAnswer(result);
    setUserAnswer("");
  };

  useEffect(() => {
    generateQuestion();
  }, []);

  useEffect(() => {
    const isValid = userAnswer !== "" && parseInt(userAnswer) === correctAnswer;
    onVerify(isValid);
  }, [userAnswer, correctAnswer, onVerify]);

  return (
    <div className={`space-y-3 ${className}`} data-testid="captcha-field">
      <label className="block text-sm font-medium text-gray-700">
        Security Check: Solve the Math Problem *
      </label>
      <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border">
        <span className="text-xl font-mono font-semibold text-gray-800">
          {question.replace(' = ?', '')}
        </span>
        <span className="text-lg text-gray-600">=</span>
        <input
          type="number"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          className="w-24 px-3 py-2 text-center border border-gray-300 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent text-lg"
          placeholder="?"
          data-testid="captcha-input"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={generateQuestion}
          className="p-2 h-auto border-gray-300"
          data-testid="captcha-refresh"
        >
          <RefreshCw size={16} />
        </Button>
      </div>
      <p className="text-sm text-gray-600 bg-blue-50 p-2 rounded text-center">
        💡 Please solve the math problem above to verify you're human
      </p>
      
      {/* Honeypot field - hidden from users */}
      <input
        type="text"
        name="website"
        value=""
        onChange={() => {}}
        style={{
          position: 'absolute',
          left: '-9999px',
          top: '-9999px',
          visibility: 'hidden'
        }}
        tabIndex={-1}
        autoComplete="off"
        data-testid="honeypot-field"
      />
    </div>
  );
}