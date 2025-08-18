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
        Security Check *
      </label>
      <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border">
        <span className="text-lg font-mono font-semibold text-gray-800">
          {question}
        </span>
        <input
          type="number"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          className="w-20 px-2 py-1 text-center border border-gray-300 rounded focus:ring-2 focus:ring-num-teal focus:border-transparent"
          placeholder="?"
          data-testid="captcha-input"
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={generateQuestion}
          className="p-1 h-auto"
          data-testid="captcha-refresh"
        >
          <RefreshCw size={16} />
        </Button>
      </div>
      <p className="text-xs text-gray-500">
        Please solve the math problem above to continue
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