import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface PageBackNavProps {
  text?: string;
  href?: string;
  className?: string;
}

export default function PageBackNav({ 
  text = "Back to Home", 
  href = "/",
  className = ""
}: PageBackNavProps) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(href);
  };

  return (
    <div className={`bg-gray-50 py-4 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          onClick={handleClick}
          className="flex items-center space-x-2 text-num-teal hover:text-num-dark-teal font-medium"
          data-testid="button-back-nav"
        >
          <ArrowLeft size={20} />
          <span>{text}</span>
        </Button>
      </div>
    </div>
  );
}