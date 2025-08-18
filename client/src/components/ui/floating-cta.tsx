import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function FloatingCTA() {
  return (
    <div className="fixed bottom-6 right-6 z-50" data-testid="floating-cta">
      <Button 
        className="bg-accent-lime hover:bg-green-400 text-dark-navy px-6 py-3 rounded-full font-bold shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
        data-testid="button-floating-list-free"
      >
        <Plus className="w-4 h-4 mr-2" />
        List for Free
      </Button>
    </div>
  );
}
