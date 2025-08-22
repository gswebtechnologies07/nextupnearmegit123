import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import NewsletterPopup from "@/components/shared/newsletter-popup";

interface NewsletterButtonProps {
  defaultCity?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
  className?: string;
  text?: string;
}

/**
 * A reusable newsletter subscription button that opens the unified newsletter popup.
 * Can be used throughout the site with consistent styling and functionality.
 */
export default function NewsletterButton({ 
  defaultCity = "", 
  variant = "default", 
  size = "default",
  className = "",
  text = "Subscribe to Newsletter"
}: NewsletterButtonProps) {
  return (
    <NewsletterPopup defaultCity={defaultCity} variant="inline">
      <Button
        variant={variant}
        size={size}
        className={`${className} flex items-center justify-center`}
        data-testid="newsletter-button"
      >
        <Mail className="mr-2 h-4 w-4" />
        {text}
      </Button>
    </NewsletterPopup>
  );
}