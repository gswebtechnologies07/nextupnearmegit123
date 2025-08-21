import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";

interface InlineHeaderNavProps {
  title: string;
  subtitle?: string;
  href?: string;
  className?: string;
}

export default function InlineHeaderNav({ 
  title,
  subtitle,
  href = "/",
  className = ""
}: InlineHeaderNavProps) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(href);
  };

  return (
    <div className={`bg-gray-50 border-b ${className}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            onClick={handleClick}
            className="p-1 text-num-teal hover:text-num-dark-teal"
            data-testid="button-back-nav"
          >
            <ArrowLeft size={18} />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-num-black leading-tight">{title}</h1>
            {subtitle && (
              <p className="text-num-medium-gray mt-0.5 text-sm leading-tight">{subtitle}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}