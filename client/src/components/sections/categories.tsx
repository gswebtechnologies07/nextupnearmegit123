const categories = [
  { name: "Restaurants", emoji: "🍔" },
  { name: "Fitness", emoji: "🏋️" },
  { name: "Beauty & Wellness", emoji: "💇" },
  { name: "Nightlife", emoji: "🍸" },
  { name: "Family", emoji: "👨‍👩‍👧‍👦" },
  { name: "Arts & Culture", emoji: "🎭" },
  { name: "Events Today", emoji: "📅" },
  { name: "Promotions", emoji: "🏷️" },
];

export default function Categories() {
  return (
    <section className="py-12 bg-white" data-testid="categories-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-dark-navy" data-testid="categories-title">
            Browse by category
          </h2>
          <a 
            href="#" 
            className="text-primary-blue hover:text-blue-600 font-semibold transition-colors"
            data-testid="link-all-categories"
          >
            View all categories
          </a>
        </div>
        
        <div className="flex flex-wrap gap-3" data-testid="categories-list">
          {categories.map((category, index) => (
            <button
              key={index}
              className="bg-gray-100 hover:bg-primary-blue hover:text-white text-slate-custom px-4 py-2 rounded-full font-medium transition-colors cursor-pointer flex items-center space-x-2"
              data-testid={`category-${category.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <span className="text-lg">{category.emoji}</span>
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
