import { Play } from "lucide-react";

const entrepreneurs = [
  {
    id: 1,
    name: "Maria Rodriguez",
    business: "Authentic Tacos Maria",
    openedDate: "March 10, 2024",
    quote: "Opening Near Me helped us connect with our community before day one!",
    hasVideo: true
  },
  {
    id: 2,
    name: "David Chen",
    business: "Chen's Martial Arts Academy",
    openedDate: "February 28, 2024",
    quote: "We had 50 students sign up before we even opened our doors.",
    hasVideo: false
  },
  {
    id: 3,
    name: "Sarah Johnson",
    business: "Eco-Friendly Cleaning Co.",
    openedDate: "March 5, 2024",
    quote: "The platform gave us the visibility we needed to launch successfully.",
    hasVideo: true
  }
];

export default function Spotlight() {
  return (
    <section className="py-16 bg-white" data-testid="spotlight-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-dark-navy mb-2" data-testid="spotlight-title">
            <span className="text-primary-blue">Spotlight:</span> Local Stories from Entrepreneurs and Organizers
          </h2>
        </div>
        
        <div className="space-y-6" data-testid="entrepreneur-stories">
          {entrepreneurs.map((entrepreneur) => (
            <div 
              key={entrepreneur.id}
              className="bg-gray-50 rounded-xl p-6 flex items-start space-x-6"
              data-testid={`entrepreneur-story-${entrepreneur.id}`}
            >
              <div className="relative flex-shrink-0">
                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-gray-600 font-bold text-lg">
                    {entrepreneur.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                {entrepreneur.hasVideo && (
                  <button 
                    className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary-blue rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                    data-testid={`play-button-${entrepreneur.id}`}
                  >
                    <Play className="w-4 h-4 text-white fill-white" />
                  </button>
                )}
              </div>
              
              <div className="flex-1">
                <div className="mb-2">
                  <h3 className="font-bold text-dark-navy text-lg" data-testid={`entrepreneur-name-${entrepreneur.id}`}>
                    {entrepreneur.name}
                  </h3>
                  <p className="text-slate-custom" data-testid={`business-name-${entrepreneur.id}`}>
                    {entrepreneur.business}
                  </p>
                  <p className="text-sm text-slate-custom" data-testid={`opened-date-${entrepreneur.id}`}>
                    Opened {entrepreneur.openedDate}
                  </p>
                </div>
                
                <blockquote className="text-dark-navy italic text-lg" data-testid={`entrepreneur-quote-${entrepreneur.id}`}>
                  "{entrepreneur.quote}"
                </blockquote>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}