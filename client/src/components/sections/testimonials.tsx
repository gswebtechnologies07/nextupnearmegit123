const customerTestimonials = [
  {
    initial: "T",
    name: "Taylor J.",
    role: "Local Explorer",
    quote: "I found three new spots last weekend thanks to NextUpNearMe. The coffee store I discovered is now my favorite morning spot!",
    bgColor: "from-blue-50 to-indigo-50",
    avatarColor: "bg-primary-blue"
  },
  {
    initial: "M",
    name: "Marcus J.",
    role: "Atlanta",
    quote: "I found 3 new coffee stores before they even opened thanks to NextUpNearMe!",
    bgColor: "from-green-50 to-emerald-50",
    avatarColor: "bg-accent-lime text-dark-navy"
  },
  {
    initial: "L",
    name: "Laura M.",
    role: "Charlotte",
    quote: "I love checking the site every week to see what's launching near me.",
    bgColor: "from-purple-50 to-pink-50",
    avatarColor: "bg-purple-500"
  }
];

const businessTestimonials = [
  {
    businessName: "Joe's Pizza",
    location: "Atlanta",
    quote: "We listed before launch and had a line on opening day.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
    listingType: "Featured Listing"
  },
  {
    businessName: "Sweet Roots Café",
    location: "Business Owner",
    quote: "Listing our opening brought in new customers before we even launched.",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100",
    listingType: "Free Listing"
  }
];

export default function Testimonials() {
  return (
    <>
      {/* Customer Testimonials */}
      <section className="py-16 bg-white" data-testid="customer-testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-navy mb-4" data-testid="customer-testimonials-title">
              What locals are saying
            </h2>
            <p className="text-xl text-slate-custom" data-testid="customer-testimonials-description">
              Real stories from people discovering new favorites
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="customer-testimonials-grid">
            {customerTestimonials.map((testimonial, index) => (
              <div 
                key={index}
                className={`bg-gradient-to-br ${testimonial.bgColor} p-6 rounded-xl`}
                data-testid={`customer-testimonial-${index}`}
              >
                <div className="flex items-center mb-4">
                  <div className={`w-12 h-12 ${testimonial.avatarColor} rounded-full flex items-center justify-center text-white font-bold`}>
                    {testimonial.initial}
                  </div>
                  <div className="ml-4">
                    <h4 className="font-semibold text-dark-navy" data-testid={`customer-name-${index}`}>
                      {testimonial.name}
                    </h4>
                    <p className="text-slate-500 text-sm" data-testid={`customer-role-${index}`}>
                      {testimonial.role}
                    </p>
                  </div>
                </div>
                <p className="text-slate-custom italic" data-testid={`customer-quote-${index}`}>
                  "{testimonial.quote}"
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Testimonials */}
      <section className="py-16 bg-gray-50" data-testid="business-testimonials-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-dark-navy mb-4" data-testid="business-testimonials-title">
              Success stories from businesses
            </h2>
            <p className="text-xl text-slate-custom" data-testid="business-testimonials-description">
              See how NextUpNearMe helped local businesses launch strong
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8" data-testid="business-testimonials-grid">
            {businessTestimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="bg-white p-8 rounded-xl shadow-lg"
                data-testid={`business-testimonial-${index}`}
              >
                <div className="flex items-center mb-6">
                  <img 
                    src={testimonial.image}
                    alt={testimonial.businessName}
                    className="w-16 h-16 rounded-full object-cover"
                    data-testid={`business-image-${index}`}
                  />
                  <div className="ml-4">
                    <h4 className="font-bold text-dark-navy text-lg" data-testid={`business-name-${index}`}>
                      {testimonial.businessName}
                    </h4>
                    <p className="text-slate-500" data-testid={`business-location-${index}`}>
                      {testimonial.location}
                    </p>
                  </div>
                </div>
                <p className="text-slate-custom text-lg italic mb-4" data-testid={`business-quote-${index}`}>
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center">
                  <div className="flex text-amber-custom" data-testid={`business-rating-${index}`}>
                    {[...Array(5)].map((_, i) => (
                      <span key={i}>⭐</span>
                    ))}
                  </div>
                  <span className="ml-2 text-slate-500 text-sm" data-testid={`business-listing-type-${index}`}>
                    {testimonial.listingType}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
