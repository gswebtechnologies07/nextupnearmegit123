import { useState, useEffect } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ScrollToTop() {
  const [scrollState, setScrollState] = useState<'top' | 'middle' | 'bottom'>('top');

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight;
      const clientHeight = document.documentElement.clientHeight;
      
      // Calculate how far from bottom we are
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      
      if (scrollTop < 100) {
        // Near the top of the page
        setScrollState('top');
      } else if (distanceFromBottom < 200) {
        // Near the bottom of the page
        setScrollState('bottom');
      } else {
        // In the middle - don't show any button
        setScrollState('middle');
      }
    };

    window.addEventListener("scroll", handleScroll);
    // Call once to set initial state
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const scrollToBottom = () => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: "smooth",
    });
  };

  return (
    <>
      {scrollState === 'top' && (
        <Button
          onClick={scrollToBottom}
          className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-full bg-num-teal hover:bg-num-dark-teal text-white shadow-lg transition-all duration-300 hover:shadow-xl"
          size="icon"
          data-testid="button-scroll-to-bottom"
        >
          <ChevronDown size={24} />
        </Button>
      )}
      {scrollState === 'bottom' && (
        <Button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 w-12 h-12 rounded-full bg-num-teal hover:bg-num-dark-teal text-white shadow-lg transition-all duration-300 hover:shadow-xl"
          size="icon"
          data-testid="button-scroll-to-top"
        >
          <ChevronUp size={24} />
        </Button>
      )}
    </>
  );
}